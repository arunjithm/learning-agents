POLICY = {
    "read_docs": "allow",
    "edit_source": "allow",
    "run_tests": "allow",
    "install_dependency": "approve",
    "read_prod_secrets": "deny",
    "deploy_production": "approve",
}

def gate(action: str, approved_by_human: bool = False) -> str:
    rule = POLICY.get(action, "deny")          # unknown actions are denied by default
    if rule == "allow":
        return "run"
    if rule == "approve":
        return "run" if approved_by_human else "wait for approval"
    return "blocked"

for a in ["run_tests", "deploy_production", "read_prod_secrets", "delete_repo"]:
    print(f"{a:<18} -> {gate(a)}")
