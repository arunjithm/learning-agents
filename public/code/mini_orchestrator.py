# A tiny orchestrator: explicit state, explicit transitions, a retry limit and a human gate.
# Agents are stubbed so the workflow runs offline.

TRANSITIONS = {  # (current stage, outcome) -> next stage
    ("requirements", "approved"): "architecture",
    ("requirements", "rejected"): "requirements",
    ("architecture", "approved"): "development",
    ("architecture", "rejected"): "architecture",
    ("development", "done"):      "testing",
    ("testing", "passed"):        "review",
    ("testing", "failed"):        "development",
    ("review", "approved"):       "release_approval",
    ("review", "rejected"):       "development",
    ("release_approval", "approved"): "complete",
}

def run_agent(stage: str, test_results: list) -> str:
    """Stub agents. A real system would call the Product, Architect, Developer... agents here."""
    if stage == "testing":
        return test_results.pop(0)          # scripted QA results, e.g. ["failed", "passed"]
    return "done" if stage == "development" else "approved"

def human_approves(stage: str) -> str:
    answer = "approved"   # a real system pauses here and waits for a person
    print(f"  [human gate] {stage}: {answer}")
    return answer

def orchestrate(test_results: list, max_dev_attempts: int = 3) -> dict:
    state = {"stage": "requirements", "dev_attempts": 0, "log": []}
    while state["stage"] != "complete":
        stage = state["stage"]
        if stage == "development":
            state["dev_attempts"] += 1
            if state["dev_attempts"] > max_dev_attempts:
                state["stage"] = "escalated_to_human"
                print("  retry limit reached: escalating instead of looping forever")
                break
        outcome = human_approves(stage) if stage == "release_approval" else run_agent(stage, test_results)
        nxt = TRANSITIONS[(stage, outcome)]
        state["log"].append(f"{stage} --{outcome}--> {nxt}")
        print(state["log"][-1])
        state["stage"] = nxt              # the orchestrator, not the agent, moves the state
    return state

if __name__ == "__main__":
    print("Run 1: tests fail once, then pass")
    print("final stage:", orchestrate(["failed", "passed"])["stage"])
    print("\nRun 2: tests keep failing")
    print("final stage:", orchestrate(["failed"] * 5)["stage"])
