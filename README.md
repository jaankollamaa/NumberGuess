# Number Guess

A terminal number guessing game built with [Bun](https://bun.sh) and TypeScript.

The computer thinks of a random number in a range you choose (1 to 100 by default). You guess it, and after every wrong
guess you are told whether the number is **higher** or **lower**. Every guess is counted, and
your result is saved to a scoreboard under your name.

## Requirements

- [Bun](https://bun.sh) installed (`bun --version` should print a version)

## Run

```bash
bun run index.ts
# or
bun start
```

1. Enter your name so your score can be kept.
2. Choose the lowest and highest number, or press Enter to keep the defaults (1 and 100).
3. Guess the number (type `q` to quit).
4. When you win, your guess count and range are added to the scoreboard and the top 10 are shown.

Scores are saved to `scoreboard.json` (ignored by git), so they survive between runs.

## Contributing rules

All work in this repository follows these rules (also listed in [AGENTS.md](AGENTS.md)):

1. All new developments have to be registered in GitHub as an issue.
2. Titles and bodies of issues have to be in Connextra form:
   `As a <role>, I want <goal>, so that <benefit>`.
3. Check for duplicate issues before creating a new one.
4. Use a different branch for each issue.
5. After confirming the change, commit it into `main`, push, and close the issue along with the branch.