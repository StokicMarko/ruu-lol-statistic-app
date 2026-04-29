import { api } from '../api.js';
import {
  championIconUrl,
  escapeHtml,
  fmtDuration,
  kdaRatio,
  profileIconUrl,
  QUEUE_LABEL,
  timeAgo,
} from '../components/format.js';

export async function renderSummoner(view, { platform, gameName, tagLine }) {
  view.innerHTML = `<div class="loader">Looking up ${escapeHtml(gameName)}#${escapeHtml(tagLine)} on ${platform.toUpperCase()}…</div>`;

  let summoner, matches;
  try {
    const sumRes = await api.summoner(gameName, tagLine, platform);
    summoner = sumRes.summoner;
    const matchRes = await api.matchesByPuuid(summoner.puuid, platform, 20);
    matches = matchRes.matches;
  } catch (err) {
    view.innerHTML = `<div class="error">Could not load summoner: ${escapeHtml(err.message)}</div>`;
    return;
  }

  view.innerHTML = `
    ${profileCard(summoner)}
    <div class="section-title">Recent Matches</div>
    <div id="match-list">
      ${matches.map((m) => matchRow(m, summoner.puuid, platform)).join('') || '<div class="empty"><p>No matches found.</p></div>'}
    </div>
  `;

  view.querySelectorAll('.match[data-match-id]').forEach((row) => {
    row.addEventListener('click', () => {
      location.hash = `#/match/${platform}/${row.dataset.matchId}`;
    });
  });
}

function profileCard(s) {
  return `
    <section class="profile-card">
      <div class="profile-icon">
        <img src="${profileIconUrl(s.profileIconId)}" alt="" onerror="this.replaceWith(document.createTextNode('${escapeHtml(s.gameName[0] || '?')}'))" />
      </div>
      <div class="profile-meta">
        <h2>${escapeHtml(s.gameName)} <span class="tag">#${escapeHtml(s.tagLine)}</span></h2>
        <div class="level">Level ${s.summonerLevel} · ${s.platform.toUpperCase()}</div>
      </div>
      <div class="profile-ranks">
        <div class="rank-tile">
          <div class="label">Ranked Solo</div>
          <div class="value">${escapeHtml(s.rankSolo)}</div>
        </div>
        <div class="rank-tile">
          <div class="label">Ranked Flex</div>
          <div class="value">${escapeHtml(s.rankFlex)}</div>
        </div>
      </div>
    </section>
  `;
}

function matchRow(m) {
  const queue = m.queueLabel || QUEUE_LABEL[m.queueId] || m.gameMode || 'Match';
  const cls = m.win ? 'win' : 'loss';
  return `
    <div class="match ${cls}" data-match-id="${escapeHtml(m.matchId)}">
      <div class="stripe"></div>
      <div class="champ">
        <img src="${championIconUrl(m.championId)}" alt="${escapeHtml(m.championName)}" onerror="this.replaceWith(document.createTextNode('${escapeHtml((m.championName || '?')[0])}'))" />
      </div>
      <div class="meta">
        <div class="top">
          <span class="result">${m.win ? 'Victory' : 'Defeat'}</span>
          <span>· ${escapeHtml(queue)}</span>
          <span>· ${fmtDuration(m.gameDuration)}</span>
          <span>· ${timeAgo(m.gameCreation)}</span>
        </div>
        <div class="champ-name">${escapeHtml(m.championName)}</div>
      </div>
      <div class="kda">
        <div class="score">${m.kills} / ${m.deaths} / ${m.assists}</div>
        <div class="ratio">${kdaRatio(m.kills, m.deaths, m.assists)} KDA</div>
      </div>
      <div class="stat">
        <div class="label">CS</div>
        <div class="value">${m.cs}</div>
      </div>
      <div class="stat">
        <div class="label">Vision</div>
        <div class="value">${m.visionScore}</div>
      </div>
    </div>
  `;
}
