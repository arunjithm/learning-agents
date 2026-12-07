---
name: run-checks
description: Runs the project's checks (compile, tests, conventions) and summarises the result. Use before committing or when asked whether the code is healthy.
allowed-tools: Bash(bash "${CLAUDE_SKILL_DIR}/scripts/check.sh")
---

Run the checks:

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/check.sh"
```

Then reply with:

1. One line per check: ✅ or ❌, the check's name, and the key number
   (for example "9 tests, 0 failures").
2. For each ❌, the first error and the file and line it points to.
3. Nothing else. Do not fix anything unless you are asked to.
