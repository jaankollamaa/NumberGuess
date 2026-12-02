# AGENTS.md

Instructions for AI coding agents (and humans) working in this repository.

## Project

A terminal number guessing game written in TypeScript for [Bun](https://bun.sh).
The program picks a number from 1 to 100; the player guesses, gets a higher/lower hint,
and each guess is counted on a scoreboard saved to `scoreboard.json`.

- Run: `bun run index.ts`
- No external dependencies. Keep it that way unless an issue explicitly requires one.

## Workflow rules

Every change follows these five rules, in order.

1. **Register every new development as a GitHub issue.** No code is written before an issue exists.
2. **Write issue titles and bodies in Connextra form.**
   - Title: `As a <role>, I want <goal>, so that <benefit>`
   - Body: the same sentence on the first line, followed by acceptance criteria.

   ```markdown
   As a player, I want to see a "too high" or "too low" hint, so that I can find the number faster.

   ## Acceptance criteria
   - [ ] Guessing above the number prints a "too high" hint
   - [ ] Guessing below the number prints a "too low" hint
   ```
3. **Check for duplicate issues first.** Search open and closed issues before creating one:
   `gh issue list --state all --search "<keywords>"`. If a similar issue exists, comment on it instead of creating a new one.
4. **Use a different branch for each issue.** Never work directly on `main`.
   Name it after the issue, e.g. `issue-12-scoreboard`: `git switch -c issue-12-scoreboard`.
5. **After the change is confirmed, commit to `main`, push, and close the issue along with the branch.**
   ```bash
   git switch main
   git merge --no-ff issue-12-scoreboard -m "Add scoreboard (closes #12)"
   git push origin main
   gh issue close 12 --comment "Done and merged into main."
   git push origin --delete issue-12-scoreboard
   git branch -d issue-12-scoreboard
   ```
   "Confirmed" means the person who requested the change has tested it and said it is OK.

## Code guidelines

- Keep code readable and simple; add comments that explain *why*, not just *what*.
- Handle edge cases (invalid input, missing or corrupt `scoreboard.json`, end of input).
- **Show user-friendly error messages for invalid input.** Never crash and never show a raw error or
  stack trace to the player. A good message says what was wrong and what to enter instead, for example
  `Please enter a whole number from 1 to 100.` Invalid input must not count as a guess or change the score.
- Never claim code is tested unless it was actually run.