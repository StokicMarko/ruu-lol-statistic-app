# Ruu — Server

Express + Sequelize (SQLite) backend that proxies and caches the Riot Games API for the Ruu desktop app.

## Setup

```bash
cd server
npm install
cp .env.example .env
# (optional) put your Riot API key into .env
npm run dev
```

The server listens on `http://localhost:4000` by default.

## Mock mode vs live mode

If `RIOT_API_KEY` is empty, the server runs in **mock mode** — every endpoint returns realistic, deterministic fake data so the desktop UI works out of the box.

Add a key from [developer.riotgames.com](https://developer.riotgames.com) to `.env` to switch to live mode.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | server status, mock-mode flag |
| GET | `/api/stats/overview?platform=euw1` | server-wide aggregates for the home dashboard |
| GET | `/api/summoner/:gameName/:tagLine?platform=euw1` | resolve a Riot ID to a summoner profile |
| GET | `/api/matches/by-puuid/:puuid?platform=euw1&count=20` | recent matches for a player |
| GET | `/api/matches/:matchId?platform=euw1` | full match detail |

`stats/overview` returns realistic fabricated EUW numbers in mock mode (totals, 14-day match volume, top champions, queue and rank distributions, top-of-Challenger leaderboard). In live mode it falls back to counts of locally cached rows since aggregating real server-wide stats is out of scope for a personal API key.

## Cache

Looked-up summoners and matches are persisted to `src/data/ruu.sqlite`. Delete the file to reset.
