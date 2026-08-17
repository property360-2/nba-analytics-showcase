# Lakers Analytics — NBA Performance Dashboard

An interactive, data-driven web application that analyzes the **Los Angeles Lakers' 2024–25 regular season**. Built as a portfolio-quality showcase of turning a real-world dataset into structured analytics and an interactive frontend.

> **Note on season:** The project was originally specified for the 2025–26 season, but that season had not yet been played when the project was built (only pre-season results existed). The application therefore uses the complete, verifiable **2024–25 season** — while remaining fully season-agnostic so a different season can be swapped in through the same data pipeline.

## Project

The application lets users explore:

- Season performance (record, scoring, efficiency, monthly trends)
- Win vs. loss differences across every box-score statistic
- Home vs. away performance
- Per-game results and head-to-head box scores
- Opponent-level records and margins
- Player season stats, efficiency, plus/minus, and game-by-game trends
- Statistical relationships (correlation) between box-score stats and winning

## Objective

The dashboard answers analytical questions such as:

- How did the Lakers perform over the course of the season?
- What statistics are associated with Lakers wins?
- How different are wins from losses?
- Are the Lakers better at home or on the road?
- Which opponents were the Lakers strongest and weakest against?
- Which players contributed most, and how did their performance trend over time?
- How strongly do shooting, rebounding, and turnovers relate to outcomes?

Every chart and insight is derived from the actual dataset — nothing is hardcoded or fabricated.

## Data Source

Data comes from the **NBA's official public data feed** (`data.nba.com`), the same backend that powers nba.com:

- League schedule + results: `https://data.nba.com/data/v2015/json/mobile_teams/nba/2024/league/00_full_schedule.json`
- Box scores: `https://data.nba.com/data/10s/v2015/json/mobile_teams/nba/2024/scores/gamedetail/{gameId}_gamedetail.json`

The pipeline (`scripts/ingest.mjs`) fetches the schedule and all 82 Lakers regular-season box scores (with a small request delay), normalizes them, and writes three static JSON files:

```
src/data/games.json            # 82 games + team box scores (Lakers & opponent)
src/data/players.json          # Lakers roster (derived from box scores)
src/data/playerGameStats.json  # per-game per-player stat lines
```

The deployed app reads only these static files — it never hits the network for data at runtime. Player headshots are loaded directly from the NBA's official image CDN (`https://cdn.nba.com/headshots/nba/latest/260x190/{playerId}.png`), keyed by the same NBA player IDs stored in the dataset; a graceful initials fallback is shown if a headshot is unavailable. A development-time validation script (`scripts/validate.mjs`) verifies the dataset is internally consistent (unique IDs, correct scores/point differentials, valid references, 82 games, score sums matching player point totals, etc.).

## Technology

- **React** (with TypeScript)
- **Vite**
- **Tailwind CSS** (v4)
- **Recharts** (v3)
- **React Router** (v7)
- **Lucide React** (icons)

No backend, database, or authentication — the entire app runs client-side from static files.

## Architecture

```
Static JSON (src/data/*.json)
        ↓
Analytics Layer (src/analytics/*.ts)   ← pure functions, business logic
        ↓
React UI (src/pages/, src/components/)  ← presentation only
        ↓
Charts (Recharts) + Tables
```

- **`src/data/`** — the processed dataset and typed accessors.
- **`src/types/`** — shared TypeScript interfaces (`Game`, `TeamStats`, `Player`, `PlayerGameStats`, and analytics result types).
- **`src/analytics/`** — all calculations: `teamAnalytics`, `gameAnalytics`, `playerAnalytics`, and `insights`. No analytics logic lives inside components.
- **`src/utils/`** — pure helpers (statistics, formatting).
- **`src/components/`** — reusable UI (`layout`, `ui`, `charts`, `tables`, `team`, `insights`).
- **`src/pages/`** — the four routed views.

## Features

- **Overview** (`/`) — season record, KPI cards, win/loss timeline, scoring trends, point-differential chart, and monthly performance.
- **Team Analytics** (`/team`) — "What changes when the Lakers win?", shooting/rebounding/ball-movement stats, home vs. away splits, correlation scatter plots, and a data-driven Key Insights section.
- **Player Analytics** (`/players`) — player selector, summary card, sortable season table, per-game trends with an adjustable rolling window, shooting efficiency (eFG% / TS%), plus/minus, and a two-player comparison mode.
- **Games & Opponents** (`/games`) — filterable, searchable game log, head-to-head box-score comparison for any game, and a sortable opponent table.

## Analytical Methodology

- **Win/loss comparison:** average each box-score statistic separately for wins and losses, then report the difference. Differences are described as *associated with* / *observed in* winning games — never as causes.
- **Home/away analysis:** split the season by venue and compare records, win percentage, scoring, and average margin.
- **Player analysis:** aggregate per-game lines into season stats (PPG/RPG/APG/SPG/BPG, FG%/3P%/FT%), and compute derived efficiency metrics — eFG% `(FGM + 0.5·3PM) / FGA` and TS% `PTS / (2·(FGA + 0.44·FTA))` — with safe division handling.
- **Trends:** game-by-game player performance with a trailing rolling average (default 5 games, adjustable).
- **Opponent analysis:** head-to-head records, win percentage, and average margin, with small-sample caution.
- **Correlation:** Pearson correlation between each box-score statistic and (a) point differential and (b) win/loss outcome, presented with an explicit "correlation does not imply causation" disclaimer.

## Getting Started

```bash
npm install
npm run dev        # local development
npm run ingest     # (re)fetch + build the dataset from NBA.com
npm run validate   # validate the generated dataset
npm run build      # production build (output in dist/)
npm run preview    # preview the production build
```

## Deployment

The project deploys as a static site (e.g. Vercel). `npm run build` produces the `dist/` output, and `vercel.json` provides an SPA rewrite so client-side routes (`/team`, `/players`, `/games`) resolve correctly.

## Limitations

- **Single season, one team:** findings reflect one 82-game regular season for one franchise; they are descriptive, not predictive.
- **Regular season only:** playoffs and pre-season are excluded.
- **Correlation ≠ causation:** observed associations do not imply that a statistic *causes* wins or losses.
- **Source granularity:** only the fields exposed by the NBA box-score feed are used. Some advanced metrics (e.g. on/off splits, defensive ratings) are not available in this source.
- **Small samples:** head-to-head opponent records and per-player monthly splits can involve very few games and should be read cautiously.
- **Data snapshot:** the dataset is a static snapshot of the season as published by the source.
