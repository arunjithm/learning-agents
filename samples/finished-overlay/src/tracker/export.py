"""Export tasks to CSV so they can be opened in a spreadsheet."""

from __future__ import annotations

import csv
import io
from collections.abc import Iterable

from .tasks import Task

COLUMNS = ("id", "title", "status", "due", "assignee")

# A cell starting with one of these is run as a formula by spreadsheet apps.
FORMULA_START = ("=", "+", "-", "@", "\t", "\r")


def safe_cell(text: str) -> str:
    """Return text that a spreadsheet shows as text, never runs as a formula."""
    return "'" + text if text.startswith(FORMULA_START) else text


def to_csv(tasks: Iterable[Task]) -> str:
    """Return the tasks as CSV text with a header row, one row per task.

    Dates are written as ISO 8601; a missing due date or assignee is an empty cell.
    Text that a spreadsheet would run as a formula is prefixed with a quote.
    """
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(COLUMNS)
    for t in tasks:
        writer.writerow([
            t.id,
            safe_cell(t.title),
            t.status,
            t.due.isoformat() if t.due else "",
            safe_cell(t.assignee or ""),
        ])
    return out.getvalue()
