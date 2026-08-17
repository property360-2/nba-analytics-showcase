// Data ingestion pipeline.
// Fetches the Los Angeles Lakers 2024-25 regular season from NBA.com's official
// public data feed (data.nba.com) and writes normalized static JSON files to
// src/data/. Run once during development; the deployed app only reads the JSON.
//
//   node scripts/ingest.mjs

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = join(__dirname, ".cache");
const OUT_DIR = join(__dirname, "..", "src", "data");

const LAKERS_TEAM_ID = 1610612747;
const SEASON = "2024"; // data.nba.com "season" = calendar year the season starts
const REG_SEASON_PREFIX = "00224"; // 2024-25 regular season game id prefix

const SCHEDULE_URL = `https://data.nba.com/data/v2015/json/mobile_teams/nba/${SEASON}/league/00_full_schedule.json`;
const GAME_DETAIL_URL = (gid) =>
  `https://data.nba.com/data/10s/v2015/json/mobile_teams/nba/${SEASON}/scores/gamedetail/${gid}_gamedetail.json`;

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  Referer: "https://www.nba.com/",
  Origin: "https://www.nba.com",
  Accept: "application/json",
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, retries = 3) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastError = err;
      await sleep(800 * attempt);
    }
  }
  throw lastError;
}

async function getSchedule() {
  const cachePath = join(CACHE_DIR, "schedule.json");
  if (existsSync(cachePath)) {
    return JSON.parse(await readFile(cachePath, "utf8"));
  }
  const data = await fetchJson(SCHEDULE_URL);
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(cachePath, JSON.stringify(data));
  return data;
}

async function getGameDetail(gid) {
  const cachePath = join(CACHE_DIR, `game_${gid}.json`);
  if (existsSync(cachePath)) {
    return JSON.parse(await readFile(cachePath, "utf8"));
  }
  const data = await fetchJson(GAME_DETAIL_URL(gid));
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(cachePath, JSON.stringify(data));
  return data;
}

function round(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function toTeamStats(tstsg, points) {
  const toInt = (v) => Math.round(Number(v ?? 0));
  return {
    fgm: toInt(tstsg.fgm),
    fga: toInt(tstsg.fga),
    fg3m: toInt(tstsg.tpm),
    fg3a: toInt(tstsg.tpa),
    ftm: toInt(tstsg.ftm),
    fta: toInt(tstsg.fta),
    offensiveRebounds: toInt(tstsg.oreb),
    defensiveRebounds: toInt(tstsg.dreb),
    rebounds: toInt(tstsg.reb),
    assists: toInt(tstsg.ast),
    steals: toInt(tstsg.stl),
    blocks: toInt(tstsg.blk),
    turnovers: toInt(tstsg.tov),
    personalFouls: toInt(tstsg.pf),
    points: toInt(points),
  };
}

function toPlayerGameStats(gameId, player) {
  const toInt = (v) => Math.round(Number(v ?? 0));
  return {
    gameId,
    playerId: toInt(player.pid),
    starter: Boolean(player.pos && String(player.pos).trim() !== ""),
    minutes: round((toInt(player.min) * 60 + toInt(player.sec)) / 60),
    points: toInt(player.pts),
    fgm: toInt(player.fgm),
    fga: toInt(player.fga),
    fg3m: toInt(player.tpm),
    fg3a: toInt(player.tpa),
    ftm: toInt(player.ftm),
    fta: toInt(player.fta),
    offensiveRebounds: toInt(player.oreb),
    defensiveRebounds: toInt(player.dreb),
    rebounds: toInt(player.reb),
    assists: toInt(player.ast),
    steals: toInt(player.stl),
    blocks: toInt(player.blk),
    turnovers: toInt(player.tov),
    personalFouls: toInt(player.pf),
    plusMinus: toInt(player.pm),
  };
}

function buildGame(game, detail) {
  const g = detail.g;
  const lakersSide = g.hls.tid === LAKERS_TEAM_ID ? g.hls : g.vls;
  const oppSide = g.hls.tid === LAKERS_TEAM_ID ? g.vls : g.hls;

  const lakersScore = Number(lakersSide.s);
  const oppScore = Number(oppSide.s);

  return {
    id: String(g.gid),
    date: String(g.gdte).slice(0, 10),
    opponent: oppSide.tn,
    opponentAbbreviation: oppSide.ta,
    location: g.hls.tid === LAKERS_TEAM_ID ? "HOME" : "AWAY",
    result: lakersScore > oppScore ? "W" : "L",
    lakersScore,
    opponentScore: oppScore,
    pointDifferential: lakersScore - oppScore,
    lakersStats: toTeamStats(lakersSide.tstsg, lakersScore),
    opponentStats: toTeamStats(oppSide.tstsg, oppScore),
    lakersPlayers: lakersSide.pstsg,
  };
}

async function main() {
  const schedule = await getSchedule();

  const allGames = [];
  for (const month of schedule.lscd ?? []) {
    for (const game of month.mscd?.g ?? []) {
      allGames.push(game);
    }
  }

  const lakersRegular = allGames.filter(
    (g) =>
      String(g.gid).startsWith(REG_SEASON_PREFIX) &&
      (g.v?.tid === LAKERS_TEAM_ID || g.h?.tid === LAKERS_TEAM_ID) &&
      String(g.st) === "3",
  );

  lakersRegular.sort((a, b) => a.gdte.localeCompare(b.gdte));

  console.log(`Found ${lakersRegular.length} Lakers regular-season games`);

  const games = [];
  const playerGameStats = [];
  const playerMap = new Map();

  for (const [index, scheduledGame] of lakersRegular.entries()) {
    const gid = String(scheduledGame.gid);
    const detail = await getGameDetail(gid);
    const game = buildGame(scheduledGame, detail);

    for (const p of game.lakersPlayers) {
      const playerId = Number(p.pid);
      const minutes = (Number(p.min) * 60 + Number(p.sec)) / 60;
      if (minutes <= 0) continue; // exclude DNP / inactive players

      playerGameStats.push(toPlayerGameStats(game.id, p));

      const pos = String(p.pos ?? "").trim();
      if (!playerMap.has(playerId)) {
        playerMap.set(playerId, {
          id: playerId,
          name: `${p.fn} ${p.ln}`.trim(),
          jerseyNumber: Number(p.num),
          positionCounts: {},
        });
      }
      if (pos) {
        const entry = playerMap.get(playerId);
        entry.positionCounts[pos] = (entry.positionCounts[pos] ?? 0) + 1;
      }
    }

    delete game.lakersPlayers;
    games.push(game);

    console.log(
      `  ${index + 1}/${lakersRegular.length}  ${game.date}  ${game.location === "HOME" ? "vs" : "@"} ${game.opponentAbbreviation}  ${game.lakersScore}-${game.opponentScore} (${game.result})`,
    );
    await sleep(150);
  }

  const players = [...playerMap.values()]
    .map((entry) => {
      const counts = entry.positionCounts;
      const position =
        Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || undefined;
      return {
        id: entry.id,
        name: entry.name,
        position,
        jerseyNumber: entry.jerseyNumber,
      };
    })
    .sort((a, b) => a.jerseyNumber - b.jerseyNumber);
  playerGameStats.sort((a, b) =>
    a.gameId === b.gameId ? a.playerId - b.playerId : a.gameId.localeCompare(b.gameId),
  );

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(join(OUT_DIR, "games.json"), JSON.stringify(games, null, 2));
  await writeFile(join(OUT_DIR, "players.json"), JSON.stringify(players, null, 2));
  await writeFile(
    join(OUT_DIR, "playerGameStats.json"),
    JSON.stringify(playerGameStats, null, 2),
  );

  const wins = games.filter((g) => g.result === "W").length;
  console.log(`\nDone. ${games.length} games (${wins}W-${games.length - wins}L).`);
  console.log(`${players.length} players, ${playerGameStats.length} player-game records.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
