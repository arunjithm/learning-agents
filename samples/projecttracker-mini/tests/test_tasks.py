import sys
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from tracker import Task, TaskStore  # noqa: E402


class TaskTests(unittest.TestCase):
    def test_empty_title_is_rejected(self):
        with self.assertRaises(ValueError):
            Task(id=1, title="   ")

    def test_unknown_status_is_rejected(self):
        with self.assertRaises(ValueError):
            Task(id=1, title="Write spec", status="blocked")

    def test_overdue_only_when_past_due_and_not_done(self):
        today = date(2026, 3, 10)
        self.assertTrue(Task(1, "a", due=date(2026, 3, 9)).is_overdue(today))
        self.assertFalse(Task(2, "b", due=date(2026, 3, 10)).is_overdue(today))
        self.assertFalse(Task(3, "c", status="done", due=date(2026, 3, 1)).is_overdue(today))
        self.assertFalse(Task(4, "d").is_overdue(today))


class TaskStoreTests(unittest.TestCase):
    def test_ids_increase(self):
        store = TaskStore()
        self.assertEqual([store.add("a").id, store.add("b").id], [1, 2])

    def test_move_changes_status(self):
        store = TaskStore()
        task = store.add("a")
        self.assertEqual(store.move(task.id, "done").status, "done")

    def test_overdue_lists_only_overdue_tasks(self):
        store = TaskStore()
        store.add("late", due=date(2026, 1, 1))
        store.add("fine", due=date(2027, 1, 1))
        self.assertEqual([t.title for t in store.overdue(date(2026, 6, 1))], ["late"])


if __name__ == "__main__":
    unittest.main()
