#!/usr/bin/env bash
# Project checks for ProjectTracker Mini. Exits non-zero if any check fails.
set -u
cd "$(dirname "$0")/../../../.." || exit 2   # the project root
status=0

echo "== compile =="
python3 -m compileall -q src tests && echo "ok" || status=1

echo "== tests =="
python3 -m unittest discover -s tests 2>&1 | tail -n 4 || status=1
python3 -m unittest discover -s tests >/dev/null 2>&1 || status=1

echo "== conventions =="
missing=0
for f in src/tracker/*.py; do
  head -n 1 "$f" | grep -q '^"""' || { echo "missing module docstring: $f"; missing=1; }
done
for f in src/tracker/*.py; do
  [[ "$(basename "$f")" == "__init__.py" ]] && continue
  t="tests/test_$(basename "$f")"
  [[ -f "$t" ]] || { echo "no test file for $f (expected $t)"; missing=1; }
done
if [[ "$missing" -eq 0 ]]; then echo "ok"; else status=1; fi

exit $status
