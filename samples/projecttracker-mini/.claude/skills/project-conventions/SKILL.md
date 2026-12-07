---
name: project-conventions
description: Coding conventions for ProjectTracker Mini. Use whenever writing or reviewing Python code or tests in this repository.
user-invocable: false
---

# ProjectTracker Mini conventions

## Code
- Python 3.10+, standard library only. Never add a dependency.
- Every module starts with a one-line docstring saying what it holds.
- Type-hint every public function. Use `X | None`, not `Optional[X]`.
- Public functions get a docstring that states behaviour, not implementation.
- Raise `ValueError` with a message that names the bad value.
- Dates are `datetime.date`, written as ISO 8601 (`2026-03-10`) at the edges.

## Tests
- `unittest` only. One test file per module: `tests/test_<module>.py`.
- Test names say the behaviour: `test_overdue_only_when_past_due_and_not_done`.
- Start each test file with the `sys.path` line used in `tests/test_tasks.py`.
- Use fixed dates in tests; never `date.today()`.

## Data leaving the app
- Anything written to a file a person will open (CSV, HTML) is untrusted
  output: escape it for that format.
