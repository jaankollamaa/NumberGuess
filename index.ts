// Number guessing game for Bun. Run with: bun run index.ts

const MIN = 1;
const MAX = 100;
const SCOREBOARD_FILE = "scoreboard.json";

// One finished game: who played, how many guesses it took, and when.
type Entry = { name: string; guesses: number; date: string };

// Load saved scores. If the file is missing or broken, start with an empty board.
async function loadScoreboard(): Promise<Entry[]> {
  const file = Bun.file(SCOREBOARD_FILE);
  if (!(await file.exists())) return [];
  try {
    const data = await file.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function saveScoreboard(scoreboard: Entry[]): Promise<void> {
  await Bun.write(SCOREBOARD_FILE, JSON.stringify(scoreboard, null, 2));
}

function randomNumber(): number {
  return Math.floor(Math.random() * (MAX - MIN + 1)) + MIN;
}

// prompt() returns null when input ends (Ctrl+D), so we exit cleanly instead of looping forever.
function ask(question: string): string {
  const answer = prompt(question);
  if (answer === null) {
    console.log("\nGoodbye!");
    process.exit(0);
  }
  return answer.trim();
}

function askName(): string {
  while (true) {
    const name = ask("What's your name? ");
    if (name) return name;
    console.log("Please type a name so I can keep your score.");
  }
}

// Plays one round. Returns the number of guesses used, or null if the player quit.
function playRound(): number | null {
  const secret = randomNumber();
  let guesses = 0;
  console.log(`\nI'm thinking of a number between ${MIN} and ${MAX}. Type q to quit.`);

  while (true) {
    const input = ask("Your guess: ");
    if (input.toLowerCase() === "q") return null;

    const guess = Number(input);
    // Invalid input does not count as a guess.
    if (input === "" || !Number.isInteger(guess) || guess < MIN || guess > MAX) {
      console.log(`Please enter a whole number from ${MIN} to ${MAX}.`);
      continue;
    }

    guesses++;
    if (guess < secret) console.log("Too low, go higher!");
    else if (guess > secret) console.log("Too high, go lower!");
    else return guesses;
  }
}

// Shows the 10 best games (fewest guesses first).
function printScoreboard(scoreboard: Entry[]): void {
  console.log("\n=== Scoreboard (fewest guesses wins) ===");
  if (scoreboard.length === 0) {
    console.log("No scores yet.");
    return;
  }
  const best = [...scoreboard].sort((a, b) => a.guesses - b.guesses).slice(0, 10);
  best.forEach((e, i) => {
    console.log(`${i + 1}. ${e.name} - ${e.guesses} guesses (${e.date})`);
  });
}

async function main(): Promise<void> {
  const scoreboard = await loadScoreboard();
  const name = askName();

  while (true) {
    const guesses = playRound();
    if (guesses === null) break;

    console.log(`\nCorrect, ${name}! You needed ${guesses} guess${guesses === 1 ? "" : "es"}.`);
    scoreboard.push({ name, guesses, date: new Date().toISOString().slice(0, 10) });
    await saveScoreboard(scoreboard);
    printScoreboard(scoreboard);

    const again = ask("\nPlay again? (y/n) ").toLowerCase();
    if (again !== "y" && again !== "yes") break;
  }

  console.log("Thanks for playing!");
}

await main();
