let apiBase = 'http://localhost:4000';

export async function initApi() {
  if (window.ruu?.getConfig) {
    const cfg = await window.ruu.getConfig();
    if (cfg?.apiBase) apiBase = cfg.apiBase;
  }
}

async function request(path) {
  const res = await fetch(`${apiBase}${path}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json();
}

export const api = {
  health: () => request('/api/health'),
  summoner: (gameName, tagLine, platform) =>
    request(
      `/api/summoner/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}?platform=${platform}`
    ),
  matchesByPuuid: (puuid, platform, count = 20) =>
    request(`/api/matches/by-puuid/${puuid}?platform=${platform}&count=${count}`),
  matchDetail: (matchId, platform) =>
    request(`/api/matches/${matchId}?platform=${platform}`),
  statsOverview: (platform = 'euw1') =>
    request(`/api/stats/overview?platform=${platform}`),
};
