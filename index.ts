// Number guessing game for Bun. Run with: bun run index.ts

import * as readline from "node:readline";

const DEFAULT_MIN = 1;
const DEFAULT_MAX = 100;
const SCOREBOARD_FILE = "scoreboard.json";

// The lowest and highest number the secret can be (both included).
type Range = { min: number; max: number };

// One finished game. min and max are optional because scores saved
// before the range feature existed don't have them (we treat those as 1-100).
type Entry = { name: string; guesses: number; date: string; min?: number; max?: number };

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

function randomNumber({ min, max }: Range): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// We read the player's typing line by line with Node's built-in readline (Bun supports it too).
// Unlike prompt(), an empty line (just pressing Enter) comes back as "" instead of ending the game.
const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();

// Shows the question and waits for one line. The iterator is "done" only when input really ends
// (Ctrl+D / Ctrl+Z, or piped input running out), so we exit cleanly instead of looping forever.
async function ask(question: string): Promise<string> {
  process.stdout.write(question);
  const result = await lines.next();
  if (result.done) {
    console.log("\nGoodbye!");
    process.exit(0);
  }
  return result.value.trim();
}

async function askName(): Promise<string> {
  while (true) {
    const name = await ask("What's your name? ");
    if (name) return name;
    console.log("Please type a name so I can keep your score.");
  }
}

// Asks for a whole number. Pressing Enter on its own returns the fallback value.
async function askInteger(question: string, fallback: number): Promise<number> {
  while (true) {
    const input = await ask(question);
    if (input === "") return fallback;
    const value = Number(input);
    // isSafeInteger rejects decimals, text (NaN) and numbers too big for JavaScript to store exactly.
    if (Number.isSafeInteger(value)) return value;
    console.log("Please enter a whole number (or press Enter for the default).");
  }
}

// Asks for the lowest and highest number, repeating until the pair makes sense.
async function askRange(): Promise<Range> {
  console.log("\nChoose your range (press Enter to use the default).");
  while (true) {
    const min = await askInteger(`Lowest number [${DEFAULT_MIN}]: `, DEFAULT_MIN);
    const max = await askInteger(`Highest number [${DEFAULT_MAX}]: `, DEFAULT_MAX);

    if (max <= min) {
      console.log("The highest number must be bigger than the lowest. Let's try again.");
    } else if (max - min >= Number.MAX_SAFE_INTEGER) {
      // A span this big can't be handled exactly by JavaScript's random number maths.
      console.log("That range is too large. Please choose a smaller one.");
    } else {
      return { min, max };
    }
  }
}

// Plays one round. Returns the number of guesses used, or null if the player quit.
async function playRound(range: Range): Promise<number | null> {
  const secret = randomNumber(range);
  let guesses = 0;
  console.log(`\nI'm thinking of a number between ${range.min} and ${range.max}. Type q to quit.`);

  while (true) {
    const input = await ask("Your guess: ");
    if (input.toLowerCase() === "q") return null;

    const guess = Number(input);
    // Invalid input does not count as a guess.
    if (input === "" || !Number.isInteger(guess) || guess < range.min || guess > range.max) {
      console.log(`Please enter a whole number from ${range.min} to ${range.max}.`);
      continue;
    }

    guesses++;
    if (guess < secret) console.log("Too low, go higher!");
    else if (guess > secret) console.log("Too high, go lower!");
    else return guesses;
  }
}

// Shows the 10 best games (fewest guesses first), including the range each was played on.
function printScoreboard(scoreboard: Entry[]): void {
  console.log("\n=== Scoreboard (fewest guesses wins) ===");
  if (scoreboard.length === 0) {
    console.log("No scores yet.");
    return;
  }
  const best = [...scoreboard].sort((a, b) => a.guesses - b.guesses).slice(0, 10);
  best.forEach((e, i) => {
    const min = e.min ?? DEFAULT_MIN;
    const max = e.max ?? DEFAULT_MAX;
    console.log(`${i + 1}. ${e.name} - ${e.guesses} guesses, range ${min}-${max} (${e.date})`);
  });
}

async function main(): Promise<void> {
  const scoreboard = await loadScoreboard();
  const name = await askName();

  while (true) {
    const range = await askRange();
    const guesses = await playRound(range);
    if (guesses === null) break;

    console.log(`\nCorrect, ${name}! You needed ${guesses} guess${guesses === 1 ? "" : "es"}.`);
    scoreboard.push({
      name,
      guesses,
      date: new Date().toISOString().slice(0, 10),
      min: range.min,
      max: range.max,
    });
    await saveScoreboard(scoreboard);
    printScoreboard(scoreboard);

    const again = (await ask("\nPlay again? (y/n) ")).toLowerCase();
    if (again !== "y" && again !== "yes") break;
  }

  console.log("Thanks for playing!");
}

await main();

// Reading from the keyboard can keep the program alive after main() finishes (the terminal never
// gives you your prompt back). Closing the reader and exiting explicitly makes quitting reliable.
rl.close();
process.exit(0);