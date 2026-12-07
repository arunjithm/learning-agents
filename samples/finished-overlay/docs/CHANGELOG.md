# Changelog

All notable changes to ProjectTracker Mini. Newest first.

## 0.2.0

### Added
- Export your tasks to a CSV file that opens in any spreadsheet app, with
  one row per task and dates in a sortable format (2026-03-10).

### Security
- Task titles and assignees that look like spreadsheet formulas (for example
  `=HYPERLINK(...)`) are exported as plain text, so opening the file can't run them.

## 0.1.0

### Added
- Tasks with a title, status, optional due date and assignee.
- An in-memory task store with overdue detection.
