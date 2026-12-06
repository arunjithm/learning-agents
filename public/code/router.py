PROFILES = {
    "small":     {"cost": 1,  "good_for": {"classify", "extract"}},
    "coder":     {"cost": 4,  "good_for": {"codegen", "tests"}},
    "reasoning": {"cost": 10, "good_for": {"architecture", "debug", "requirements"}},
}

def route(task: str, sensitive: bool = False, failed_once: bool = False) -> str:
    if sensitive:
        return "local"                                   # data policy beats everything
    if failed_once:
        return "reasoning"                               # explicit fallback: escalate capability
    fits = [name for name, p in PROFILES.items() if task in p["good_for"]]
    return min(fits, key=lambda n: PROFILES[n]["cost"]) if fits else "reasoning"

print(route("classify"))                       # small
print(route("codegen"))                        # coder
print(route("codegen", failed_once=True))      # reasoning
print(route("requirements", sensitive=True))   # local
