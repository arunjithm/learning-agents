"""budget_guard.py - stop a looping agent before it runs up the bill.

A RunGuard sits between the agent loop and the model/tools. Before every step it
checks four limits: steps, wall-clock time, dollars, and repeated identical tool
calls. When a limit trips, the run stops with a clear reason and the state so far,
so a human (or a cheaper retry) can take over.

Runs offline: the "model" below is scripted to get stuck retrying a failing tool.
    python3 budget_guard.py
"""
import hashlib
import json
import time
from dataclasses import dataclass, field

# Illustrative prices in US dollars per million tokens. Use your provider's real rates.
PRICES = {
    "small":     {"input": 1.00, "cached_input": 0.10, "output": 5.00},
    "reasoning": {"input": 5.00, "cached_input": 0.50, "output": 25.00},
}


class StopRun(Exception):
    """Raised when a guard limit trips. `reason` says which one."""

    def __init__(self, reason: str, detail: str):
        super().__init__(f"{reason}: {detail}")
        self.reason = reason


@dataclass
class RunGuard:
    max_steps: int = 25
    max_usd: float = 0.50
    max_seconds: float = 120.0
    max_repeats: int = 3          # same tool + same arguments this many times = a loop
    warn_at: float = 0.8          # warn when 80% of the budget is spent
    steps: int = 0
    spent_usd: float = 0.0
    started: float = field(default_factory=time.monotonic)
    seen_calls: dict = field(default_factory=dict)
    log: list = field(default_factory=list)

    def before_step(self, estimated_usd: float = 0.0) -> None:
        """Call before each model call. Refuses the call if it would break a limit."""
        if self.steps >= self.max_steps:
            raise StopRun("max_steps", f"{self.steps} steps used")
        if time.monotonic() - self.started > self.max_seconds:
            raise StopRun("timeout", f"over {self.max_seconds:.0f}s")
        if self.spent_usd + estimated_usd > self.max_usd:
            raise StopRun("budget", f"${self.spent_usd:.4f} spent, next call ~${estimated_usd:.4f}, cap ${self.max_usd:.2f}")
        self.steps += 1

    def record_usage(self, model: str, input_tokens: int, cached_tokens: int, output_tokens: int) -> float:
        """Call after each model call with the usage the API returned."""
        p = PRICES[model]
        fresh = input_tokens - cached_tokens
        cost = (fresh * p["input"] + cached_tokens * p["cached_input"] + output_tokens * p["output"]) / 1_000_000
        self.spent_usd += cost
        self.log.append({"step": self.steps, "model": model, "usd": round(cost, 5), "total": round(self.spent_usd, 5)})
        if self.spent_usd >= self.warn_at * self.max_usd:
            print(f"  ! warning: {self.spent_usd / self.max_usd:.0%} of the run budget spent")
        return cost

    def check_tool_call(self, name: str, args: dict) -> None:
        """Call before running a tool. The same call over and over means no progress."""
        key = hashlib.sha256(f"{name}:{json.dumps(args, sort_keys=True)}".encode()).hexdigest()
        self.seen_calls[key] = self.seen_calls.get(key, 0) + 1
        if self.seen_calls[key] >= self.max_repeats:
            raise StopRun("loop", f"{name}({args}) requested {self.seen_calls[key]} times")


# ---- a scripted agent that gets stuck ----------------------------------------
def fake_model(step: int, context_tokens: int) -> dict:
    """Always asks to rerun the same failing test: a classic loop."""
    return {
        "tool": "run_tests", "args": {"path": "tests/test_api.py"},
        "usage": {"input_tokens": context_tokens, "cached_tokens": int(context_tokens * 0.8) if step > 1 else 0, "output_tokens": 400},
    }


def run_tests(path: str) -> str:
    return "FAILED tests/test_api.py::test_login - ConnectionError: database not running\n" + "traceback line\n" * 300


def run_agent(guard: RunGuard, model: str = "reasoning") -> dict:
    context_tokens = 12_000                      # system prompt + task + files
    try:
        while True:
            est = context_tokens * PRICES[model]["input"] / 1_000_000
            guard.before_step(estimated_usd=est)
            reply = fake_model(guard.steps, context_tokens)
            u = reply["usage"]
            cost = guard.record_usage(model, u["input_tokens"], u["cached_tokens"], u["output_tokens"])
            print(f"step {guard.steps}: {context_tokens:>6} tokens in, ${cost:.4f} (total ${guard.spent_usd:.4f})")
            guard.check_tool_call(reply["tool"], reply["args"])
            result = run_tests(**reply["args"])
            context_tokens += len(result) // 4 + 400   # tool output and reply join the context
    except StopRun as stop:
        return {"status": "stopped", "reason": stop.reason, "detail": str(stop),
                "steps": guard.steps, "spent_usd": round(guard.spent_usd, 4),
                "next": "hand to a human with the log; don't retry the same plan"}


if __name__ == "__main__":
    print("Loop detection on (stops on the 3rd identical call):")
    print(run_agent(RunGuard()))
    print("\nLoop detection off, so the dollar cap has to catch it:")
    print(run_agent(RunGuard(max_repeats=10_000, max_usd=0.25)))
