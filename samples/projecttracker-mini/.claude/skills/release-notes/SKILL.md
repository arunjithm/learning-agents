---
name: release-notes
description: Writes the changelog entry for a release from the git history and the working-tree diff.
disable-model-invocation: true
argument-hint: "[version]"
allowed-tools: Bash(git log *) Bash(git diff *) Bash(git status *) Read Edit
---

Write the changelog entry for version **$ARGUMENTS**.

## What changed since the last commit
!`git status --short`

!`git diff --stat HEAD`

## Recent history
!`git log --oneline -10`

## Steps
1. Read the changed files listed above to understand each change.
2. Fill in [template.md](template.md). Write for users of the app, not for
   developers: say what they can now do, not which function changed.
3. Insert the entry at the top of `docs/CHANGELOG.md`, under the intro line.
4. Show me the entry you added. Do not commit.
