import csv
import io
import sys
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from tracker import Task  # noqa: E402
from tracker.export import COLUMNS, safe_cell, to_csv  # noqa: E402


def rows(text: str) -> list[list[str]]:
    return list(csv.reader(io.StringIO(text)))


class ToCsvTests(unittest.TestCase):
    def test_header_only_when_there_are_no_tasks(self):
        self.assertEqual(rows(to_csv([])), [list(COLUMNS)])

    def test_one_row_per_task_with_iso_dates(self):
        text = to_csv([Task(1, "Write spec", status="doing", due=date(2026, 3, 10), assignee="Ana")])
        self.assertEqual(rows(text)[1], ["1", "Write spec", "doing", "2026-03-10", "Ana"])

    def test_missing_due_date_and_assignee_are_empty_cells(self):
        self.assertEqual(rows(to_csv([Task(2, "Triage")]))[1], ["2", "Triage", "todo", "", ""])

    def test_commas_quotes_and_newlines_survive_a_round_trip(self):
        title = 'Fix "login", then\nship'
        self.assertEqual(rows(to_csv([Task(3, title)]))[1][1], title)

    def test_formula_like_text_is_neutralised(self):
        task = Task(4, '=HYPERLINK("http://evil.example","Click")', assignee="@admin")
        row = rows(to_csv([task]))[1]
        self.assertEqual(row[1], '\'=HYPERLINK("http://evil.example","Click")')
        self.assertEqual(row[4], "'@admin")

    def test_ordinary_text_is_unchanged(self):
        self.assertEqual(safe_cell("Plan sprint"), "Plan sprint")
