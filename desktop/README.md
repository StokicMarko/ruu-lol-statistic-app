# Ruu — Desktop

Electron client for Ruu. Renders summoner profiles and recent match history pulled from the [Ruu server](../server).

## Setup

```bash
cd desktop
npm install
npm start
```

The app expects the Ruu server to be running on `http://localhost:4000`. You can override this with the `RUU_API_BASE` environment variable.

## Structure

```
src/
├── main.js            # Electron main process
├── preload.js         # context-isolated bridge
└── renderer/
    ├── index.html     # app shell
    ├── main.js        # router + bootstrap
    ├── api.js         # thin fetch wrapper around the server
    ├── styles/        # dark theme
    ├── pages/         # home, summoner, match
    └── components/    # shared formatters
```

Champion and profile icons are loaded from [Community Dragon](https://www.communitydragon.org/), so they don't ship with the repo.

## Packaging

Built with [Electron Forge](https://www.electronforge.io/):

```bash
npm run package   # produce an unpackaged build
npm run make      # produce an installer for the current OS
```
