# A minimal agent loop in plain Python: no framework, no API key.
# The "model" is scripted so the loop runs offline; swap it for a real LLM call later.
from pathlib import Path

def write_file(path: str, content: str) -> str:
    """Tool: the agent's only way to change the world."""
    Path(path).write_text(content)
    return f"wrote {len(content)} characters to {path}"

def read_file(path: str) -> str:
    """Tool: lets the agent observe what actually happened."""
    p = Path(path)
    return p.read_text() if p.exists() else "ERROR: file not found"

TOOLS = {"write_file": write_file, "read_file": read_file}

def scripted_model(objective: str, history: list) -> dict:
    """Stand-in for an LLM. A real model would choose the next step from the history."""
    step = len(history)
    if step == 0:
        return {"tool": "write_file", "args": {"path": "prd.md",
                "content": "# PRD\n## Problem\n## Users\n"}}
    if step == 1:
        return {"tool": "read_file", "args": {"path": "prd.md"}}
    if step == 2 and "Acceptance criteria" not in history[-1]["observation"]:
        return {"tool": "write_file", "args": {"path": "prd.md",
                "content": "# PRD\n## Problem\n## Users\n## Acceptance criteria\n"}}
    if step == 3:
        return {"tool": "read_file", "args": {"path": "prd.md"}}
    return {"done": True, "summary": "PRD written and checked for required sections."}

def run_agent(objective: str, max_steps: int = 6) -> None:
    history = []                                      # state: what has happened so far
    for _ in range(max_steps):                        # control loop, with a hard limit
        decision = scripted_model(objective, history)    # reason / decide
        if decision.get("done"):
            print("DONE:", decision["summary"])
            return
        result = TOOLS[decision["tool"]](**decision["args"])   # act through a tool
        print(f"{decision['tool']} -> {result!r}")
        history.append({"action": decision, "observation": result})  # observe
    print("STOPPED: step limit reached, escalating to a human")

if __name__ == "__main__":
    run_agent("Prepare a PRD that includes acceptance criteria")
