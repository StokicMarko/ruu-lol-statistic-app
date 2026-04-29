import { api } from '../api.js';
import { championIconUrl, escapeHtml, fmtDuration } from '../components/format.js';

export async function renderMatch(view, { platform, matchId }) {
  view.innerHTML = `<div class="loader">Loading match ${escapeHtml(matchId)}…</div>`;
  let detail;
  try {
    const res = await api.matchDetail(matchId, platform);
    detail = res.detail;
  } catch (err) {
    view.innerHTML = `<div class="error">Could not load match: ${escapeHtml(err.message)}</div>`;
    return;
  }

  // Live mode returns the full Riot payload; mock mode returns our flat shape.
  const teams = detail.teams || extractTeamsFromRiot(detail);
  const duration = detail.gameDuration || detail.info?.gameDuration || 0;
  const mode = detail.gameMode || detail.info?.gameMode || 'Match';

  view.innerHTML = `
    <button class="detail-back" id="back">← Back</button>
    <h2 style="margin:.25rem 0 1rem;">${escapeHtml(mode)} · ${fmtDuration(duration)}</h2>
    ${teams.map(renderTeam).join('')}
  `;

  view.querySelector('#back').addEventListener('click', () => history.back());
}

function renderTeam(team) {
  const cls = team.win ? 'win' : 'loss';
  return `
    <section class="team ${cls}">
      <div class="team-header">
        <span>${team.win ? 'Victory' : 'Defeat'} · Team ${team.teamId === 100 ? 'Blue' : 'Red'}</span>
        <span>${team.participants.length} players</span>
      </div>
      ${team.participants.map(renderRow).join('')}
    </section>
  `;
}

function renderRow(p) {
  return `
    <div class="team-row">
      <div class="mini">
        <img src="${championIconUrl(p.championId)}" alt="" width="28" height="28" onerror="this.style.display='none'" />
      </div>
      <div class="name">
        ${escapeHtml(p.riotIdGameName || p.summonerName || 'Unknown')}
        <small>#${escapeHtml(p.riotIdTagline || '')}</small>
      </div>
      <div class="num">${p.kills} / ${p.deaths} / ${p.assists}</div>
      <div class="num">${p.cs ?? ((p.totalMinionsKilled || 0) + (p.neutralMinionsKilled || 0))} CS</div>
      <div class="num">${Math.round((p.goldEarned || 0) / 100) / 10}k</div>
    </div>
  `;
}

function extractTeamsFromRiot(detail) {
  const info = detail.info || detail;
  const winners = new Set(info.teams.filter((t) => t.win).map((t) => t.teamId));
  const grouped = { 100: [], 200: [] };
  for (const p of info.participants) grouped[p.teamId].push(p);
  return [100, 200].map((teamId) => ({
    teamId,
    win: winners.has(teamId),
    participants: grouped[teamId],
  }));
}
