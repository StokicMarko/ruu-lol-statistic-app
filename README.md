# Ruu

> Desktop client for League of Legends statistics — Electron front-end backed by a small Node/Express + Sequelize service that talks to the Riot Games API. Inspired by Blitz.

<p align="center">
  <em>Status: skeleton — UI works end-to-end on mock data; plug in a Riot API key to go live.</em>
</p>

## Screenshots

<p align="center">
  <img src="docs/homepage.png" alt="EUW server overview dashboard with stat cards, match-volume line chart, queue donut, top champions bar list, rank distribution, and a Challenger leaderboard" width="100%" />
  <br />
  <em>Home — EUW server overview: 14-day match volume, queue and rank distributions, top champions, Challenger leaderboard.</em>
</p>

<p align="center">
  <img src="docs/player_profile.png" alt="Summoner profile for Caps#EUW showing rank tiles and recent ranked match history with KDA, CS and vision score" width="100%" />
  <br />
  <em>Summoner profile — rank tiles plus recent matches with per-game KDA, CS and vision score.</em>
</p>

<p align="center">
  <img src="docs/match_details.png" alt="Match detail view with both teams' rosters, KDA, CS and gold per player" width="100%" />
  <br />
  <em>Match detail — both teams side by side with KDA, CS and gold earned.</em>
</p>

## Why this exists

This started as a hobby project a few years ago and most of the original source was lost. The repository was rebuilt from scratch in 2026 around the surviving pieces — keeping the original Electron + Node + relational-DB architecture but on modern versions of everything.

It's intentionally a **skeleton**: clean structure, a working UI on realistic fake data, and the right shape of API client to drop a real Riot key into. No heavy framework, no build step in the renderer, no third-party state library — just enough to be a starting point.

## Stack

| Layer    | Tech                                                           |
| -------- | -------------------------------------------------------------- |
| Desktop  | Electron 33 · vanilla ES modules · CSS custom properties       |
| Server   | Node 18+ · Express 4 · Sequelize 6 · SQLite (file-based cache) |
| Data     | Riot Games API (account-v1, summoner-v4, league-v4, match-v5)  |
| Packager | Electron Forge 7                                               |

## Quick start

```bash
# 1. install both apps
npm run install:all

# 2. (optional) configure the server
cp server/.env.example server/.env
# leave RIOT_API_KEY blank to run on mock data

# 3. run server + desktop together
npm start
```

The desktop window should open automatically. Search for `Caps#EUW`, `Faker#KR1`, or any Riot ID in the search bar.

A pill in the top-right shows whether the app is on **Mock Data** or **Live API**.

### Run them separately

```bash
npm run server    # http://localhost:4000
npm run desktop   # opens the Electron window
```

## Project layout

```
.
├── desktop/                  Electron client
│   ├── src/
│   │   ├── main.js           main process
│   │   ├── preload.js        IPC bridge
│   │   └── renderer/         HTML + ES modules + CSS
│   └── assets/
├── server/                   Express + Sequelize API
│   ├── src/
│   │   ├── index.js          server bootstrap
│   │   ├── config/           env + Sequelize setup
│   │   ├── models/           Summoner, Match
│   │   ├── routes/           summoner, matches, health
│   │   ├── helpers/          Riot API client + mock fixtures
│   │   └── middleware/
│   └── .env.example
└── docs/                     screenshots (add yours here)
```

## Going live

1. Sign up at [developer.riotgames.com](https://developer.riotgames.com) and grab a development key.
2. Drop it into `server/.env` as `RIOT_API_KEY=RGAPI-...`
3. Restart the server.

Cached summoners and matches land in `server/src/data/ruu.sqlite` — delete the file to wipe.

## Endpoints

All paths below are relative to `http://localhost:4000`. See [`server/README.md`](server/README.md) for details.

| Method | Path                                                  | Description                                          |
| ------ | ----------------------------------------------------- | ---------------------------------------------------- |
| GET    | `/api/health`                                         | server status, mock-mode flag                        |
| GET    | `/api/stats/overview?platform=euw1`                   | aggregates for the home dashboard (mock-only data)   |
| GET    | `/api/summoner/:gameName/:tagLine?platform=euw1`      | resolve a Riot ID to a summoner                      |
| GET    | `/api/matches/by-puuid/:puuid?platform=euw1&count=20` | recent matches for a player                          |
| GET    | `/api/matches/:matchId?platform=euw1`                 | full match detail                                    |

## Roadmap

Pieces that would naturally come next, in roughly the order I'd build them:

- [ ] Champion mastery and ranked-tier badges on the profile card
- [ ] Per-champion stats aggregation (winrate, KDA, games played)
- [ ] Live-game (spectator-v5) detection
- [ ] In-app rune / item builds
- [ ] Auto-update via Electron Forge publishers
- [ ] Tests around the Riot API mapping layer

## Disclaimer

Ruu isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing League of Legends. League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc. League of Legends © Riot Games, Inc.

## License

[MIT](LICENSE)
