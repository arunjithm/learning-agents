# ProjectTracker Mini

A deliberately small task tracker used by the **Learning Agents** course (Lessons 15 and 16)
to show how Claude Code **subagents** and **skills** live in a real repository.

Plain Python 3.10+, standard library only. No packages, no API keys.

## Run the tests

```bash
python3 -m unittest discover -s tests -v
```

## Try the agents and skills

```bash
git init && git add -A && git commit -m "Starter project"   # the release-notes skill reads git history
claude                                                       # start Claude Code in this folder
```

Then follow the walkthrough in Lesson 16:

| You type | What runs |
| --- | --- |
| `Add a CSV export for tasks` | Claude applies the `project-conventions` skill on its own |
| `/run-checks` | The `run-checks` skill runs `scripts/check.sh` |
| `Use the test-writer agent to cover src/tracker/export.py` | The `test-writer` subagent, in its own context |
| `@"code-reviewer (agent)" review the export changes` | The read-only `code-reviewer` subagent |
| `/release-notes 0.2.0` | The `release-notes` skill (only you can start it) |

## What is where

```
.claude/agents/   specialists Claude can delegate to (own context, own tools)
.claude/skills/   know-how and procedures Claude loads when needed
CLAUDE.md         facts loaded into every session
src/tracker/      the application
tests/            unittest suite
docs/             changelog
```
