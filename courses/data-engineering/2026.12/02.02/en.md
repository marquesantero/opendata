## What belongs in the history?

A colleague wants to read the same orders on another computer. What will she need from the repository? Include the program and the rules for ignoring files. Leave credentials, generated output and the virtual environment folder out of version control.

:::select

Git records versions of a project. Choose changes with `git add`. That selection is the **staging area**. Rules in `.gitignore` help prevent accidental additions.

## How can you return to working code?

A **commit** gives the staged version an ID. Commit the selection, then edit the file. Compare the saved content with the working copy.

:::commit

Saving in the editor changes the working copy. Git records another version when you commit. `git diff` compares your working copy with the staged version.

## What if someone still needs the current version?

A **branch** gives a line of work a name. Create one called missing-path, improve the warning and commit it. Then switch to main and inspect the text.

:::branch

A branch points at a commit. `git switch` changes the current branch and updates the files. Our working copy is clean before switching back to main.

## The change shipped. Now what?

Merge the improvement into main. Now imagine a downstream program looks for the exact old message. Undo the change without losing the history.

:::revert

`merge --ff-only` requires a straight path. If main has moved independently, inspect both histories first. `git revert` adds a commit that undoes an earlier change while keeping it in history.
