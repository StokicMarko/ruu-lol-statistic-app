import { api, initApi } from './api.js';
import { renderHome } from './pages/home.js';
import { renderSummoner } from './pages/summoner.js';
import { renderMatch } from './pages/match.js';

const view = document.getElementById('view');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const regionSelect = document.getElementById('region-select');
const modeIndicator = document.getElementById('mode-indicator');

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = searchInput.value.trim();
  if (!raw) return;
  // Accept "Name#TAG" or just "Name" (defaults the tag to the region).
  const [gameName, tagLineRaw] = raw.split('#');
  if (!gameName) return;
  const platform = regionSelect.value;
  const tagLine = tagLineRaw || platformToDefaultTag(platform);
  const riotId = `${gameName}#${tagLine}`;
  location.hash = `#/summoner/${platform}/${encodeURIComponent(riotId)}`;
});

function platformToDefaultTag(platform) {
  const map = {
    euw1: 'EUW', eun1: 'EUNE', na1: 'NA1', kr: 'KR1',
    br1: 'BR1', jp1: 'JP1', oc1: 'OCE', tr1: 'TR1',
    ru: 'RU', la1: 'LA1', la2: 'LA2',
  };
  return map[platform] || 'EUW';
}

async function route() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);

  if (parts.length === 0 || parts[0] === 'home') {
    renderHome(view);
    return;
  }

  if (parts[0] === 'summoner' && parts.length >= 3) {
    const platform = parts[1];
    const riotId = decodeURIComponent(parts[2]);
    const [gameName, tagLine] = riotId.split('#');
    if (!gameName || !tagLine) return renderHome(view);
    regionSelect.value = platform;
    searchInput.value = riotId;
    return renderSummoner(view, { platform, gameName, tagLine });
  }

  if (parts[0] === 'match' && parts.length >= 3) {
    const platform = parts[1];
    const matchId = decodeURIComponent(parts[2]);
    return renderMatch(view, { platform, matchId });
  }

  renderHome(view);
}

async function refreshModePill() {
  try {
    const health = await api.health();
    modeIndicator.textContent = health.mockMode ? 'Mock Data' : 'Live API';
    modeIndicator.classList.add(health.mockMode ? 'mock' : 'live');
    modeIndicator.title = health.mockMode
      ? 'No Riot API key set — serving fixtures.'
      : `Live mode · ${health.defaultPlatform.toUpperCase()}`;
  } catch {
    modeIndicator.textContent = 'Server Offline';
    modeIndicator.title = 'Could not reach the Ruu server. Run `npm run dev` in /server.';
  }
}

window.addEventListener('hashchange', route);

(async () => {
  await initApi();
  await refreshModePill();
  route();
})();
