// Development-time data validation.
// Verifies the generated static dataset is internally consistent.
//
//   node scripts/validate.mjs

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "src", "data");

async function load(name) {
  return JSON.parse(await readFile(join(DATA_DIR, name), "utf8"));
}

const errors = [];
const warn = (msg) => errors.push(`[ERROR] ${msg}`);

function assert(condition, message) {
  if (!condition) warn(message);
}

function isValidDate(value) {
  if (typeof value !== "string") return false;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

async function main() {
  const games = await load("games.json");
  const players = await load("players.json");
  const stats = await load("playerGameStats.json");

  // --- Games ---
  const gameIds = new Set();
  for (const g of games) {
    assert(g.id && !gameIds.has(g.id), `Duplicate or missing game id: ${g.id}`);
    gameIds.add(g.id);

    assert(isValidDate(g.date), `Invalid date for game ${g.id}: ${g.date}`);
    assert(typeof g.lakersScore === "number" && Number.isFinite(g.lakersScore), `Invalid lakersScore for ${g.id}`);
    assert(typeof g.opponentScore === "number" && Number.isFinite(g.opponentScore), `Invalid opponentScore for ${g.id}`);
    assert(g.pointDifferential === g.lakersScore - g.opponentScore, `pointDifferential mismatch for ${g.id}`);
    assert(g.result === (g.lakersScore > g.opponentScore ? "W" : "L"), `Result/score mismatch for ${g.id}`);
    assert(g.location === "HOME" || g.location === "AWAY", `Invalid location for ${g.id}`);
    assert(g.lakersStats.points === g.lakersScore, `lakersStats.points != score for ${g.id}`);
    assert(g.opponentStats.points === g.opponentScore, `opponentStats.points != score for ${g.id}`);
  }
  assert(games.length === 82, `Expected 82 games, found ${games.length}`);
  const wins = games.filter((g) => g.result === "W").length;
  const losses = games.filter((g) => g.result === "L").length;
  assert(wins + losses === games.length, "Win/loss does not cover all games");
  console.log(`Games: ${games.length} (${wins}W-${losses}L)`);

  // --- Players ---
  const playerIds = new Set();
  for (const p of players) {
    assert(p.id && !playerIds.has(p.id), `Duplicate or missing player id: ${p.id}`);
    playerIds.add(p.id);
    assert(typeof p.name === "string" && p.name.length > 1, `Invalid player name for ${p.id}`);
  }
  console.log(`Players: ${players.length}`);

  // --- Player game stats ---
  let playerGameCount = 0;
  for (const s of stats) {
    assert(gameIds.has(s.gameId), `playerGameStats references missing game: ${s.gameId}`);
    assert(playerIds.has(s.playerId), `playerGameStats references missing player: ${s.playerId}`);
    assert(typeof s.points === "number", `Invalid points for ${s.gameId}/${s.playerId}`);
    if (s.fga > 0 || s.fg3a > 0 || s.fta > 0 || s.minutes > 0) {
      playerGameCount++;
    }
  }
  console.log(`Player-game records: ${stats.length} (with playing time: ${playerGameCount})`);

  // Cross-check: team points vs sum of player points (allow small rounding tolerance)
  for (const g of games) {
    const gameStats = stats.filter((s) => s.gameId === g.id);
    const sumPoints = gameStats.reduce((acc, s) => acc + s.points, 0);
    assert(
      Math.abs(sumPoints - g.lakersScore) <= 2,
      `Player points sum (${sumPoints}) deviates from team score (${g.lakersScore}) for ${g.id}`,
    );
  }

  if (errors.length > 0) {
    console.error(`\n${errors.length} validation error(s):`);
    for (const e of errors) console.error("  " + e);
    process.exit(1);
  }
  console.log("\nAll validations passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
