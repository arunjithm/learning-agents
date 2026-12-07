"""Tasks and an in-memory task store."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

STATUSES = ("todo", "doing", "done")


@dataclass(frozen=True)
class Task:
    """One unit of work in a project."""

    id: int
    title: str
    status: str = "todo"
    due: date | None = None
    assignee: str | None = None

    def __post_init__(self) -> None:
        if not self.title.strip():
            raise ValueError("title must not be empty")
        if self.status not in STATUSES:
            raise ValueError(f"status must be one of {STATUSES}, got {self.status!r}")

    def is_overdue(self, today: date) -> bool:
        """A task is overdue when it has a due date in the past and is not done."""
        return self.due is not None and self.due < today and self.status != "done"


class TaskStore:
    """Keeps tasks in memory and hands out ids."""

    def __init__(self) -> None:
        self._tasks: dict[int, Task] = {}
        self._next_id = 1

    def add(self, title: str, *, due: date | None = None, assignee: str | None = None) -> Task:
        task = Task(id=self._next_id, title=title, due=due, assignee=assignee)
        self._tasks[task.id] = task
        self._next_id += 1
        return task

    def move(self, task_id: int, status: str) -> Task:
        old = self._tasks[task_id]
        new = Task(id=old.id, title=old.title, status=status, due=old.due, assignee=old.assignee)
        self._tasks[task_id] = new
        return new

    def all(self) -> list[Task]:
        return sorted(self._tasks.values(), key=lambda t: t.id)

    def overdue(self, today: date) -> list[Task]:
        return [t for t in self.all() if t.is_overdue(today)]
