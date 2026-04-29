import { api } from '../api.js';
import {
  championIconUrl,
  escapeHtml,
  fmtDuration,
} from '../components/format.js';
import {
  donutChart,
  formatShort,
  horizontalBars,
  lineChart,
  stackedBar,
} from '../components/charts.js';

const EXAMPLES = [
  { riotId: 'Ruu#EUW',         platform: 'euw1' },
  { riotId: 'Caps#EUW',        platform: 'euw1' },
  { riotId: 'Rekkles#EUW',     platform: 'euw1' },
  { riotId: 'Jankos#EUW',      platform: 'euw1' },
  { riotId: 'Hans Sama#EUW',   platform: 'euw1' },
  { riotId: 'Faker#KR1',       platform: 'kr'   },
  { riotId: 'Chovy#KR1',       platform: 'kr'   },
  { riotId: 'Doublelift#NA1',  platform: 'na1'  },
];

const RANK_COLORS = {
  IRON:        '#5a4332',
  BRONZE:      '#8b5a3c',
  SILVER:      '#9aa0a6',
  GOLD:        '#f0b94c',
  PLATINUM:    '#5fa8d3',
  EMERALD:     '#48b079',
  DIAMOND:     '#7ba8d6',
  MASTER:      '#c084fc',
  GRANDMASTER: '#ef4444',
  CHALLENGER:  '#fb923c',
};

export async function renderHome(view) {
  view.innerHTML = `<div class="loader">Loading EUW server overview…</div>`;
  let overview;
  try {
    const res = await api.statsOverview('euw1');
    overview = res.overview;
  } catch (err) {
    view.innerHTML = `
      <div class="error">
        Could not load server stats: ${escapeHtml(err.message)}
        <p style="margin-top:.75rem; color:var(--text-dim); font-size:.85rem">
          Make sure the Ruu server is running (<code>npm run server</code>).
        </p>
      </div>
      ${renderExamples()}
    `;
    bindExamples(view);
    return;
  }

  view.innerHTML = `
    <section class="hero">
      <div class="hero-title">
        <h1>EUW Server Overview</h1>
        <p>Last 14 days of activity across the EU West server.</p>
      </div>
      <div class="hero-meta">
        <span>Updated ${escapeHtml(new Date(overview.generatedAt).toLocaleString())}</span>
      </div>
    </section>

    ${renderStatCards(overview)}

    <div class="grid grid-2">
      <div class="card">
        <div class="card-header">
          <h3>Match volume</h3>
          <span class="card-sub">Games played per day</span>
        </div>
        <div class="card-body chart-wrap">
          ${lineChart(
            overview.matchesPerDay.map((d) => ({ label: d.date, value: d.count })),
            { width: 720, height: 220, ariaLabel: 'Daily match volume' }
          )}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Queue distribution</h3>
          <span class="card-sub">Where players are spending their games</span>
        </div>
        <div class="card-body">
          ${donutChart(
            overview.queueDistribution.map((q) => ({ label: q.label, value: q.count })),
            { ariaLabel: 'Queue distribution', centerLabel: formatShort(overview.totals.matchesIndexed), centerSubLabel: 'matches' }
          )}
        </div>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="card-header">
          <h3>Top champions</h3>
          <span class="card-sub">Most-picked over the last 14 days</span>
        </div>
        <div class="card-body">
          ${renderTopChampions(overview.topChampions)}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Solo Queue rank distribution</h3>
          <span class="card-sub">Share of ranked players by tier</span>
        </div>
        <div class="card-body">
          ${stackedBar(
            overview.rankDistribution.map((r) => ({
              label: titleCase(r.tier),
              value: r.percentage,
              color: RANK_COLORS[r.tier],
            }))
          )}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>EUW leaderboard</h3>
        <span class="card-sub">Top of Challenger right now (mock)</span>
      </div>
      <div class="card-body">
        ${renderLeaderboard(overview.leaderboard)}
      </div>
    </div>

    ${renderExamples()}
  `;

  bindExamples(view);
  bindLeaderboard(view);
}

function renderStatCards(o) {
  return `
    <section class="stat-cards">
      <div class="stat-card">
        <div class="stat-label">Summoners tracked</div>
        <div class="stat-value">${formatShort(o.totals.summonersTracked)}</div>
        <div class="stat-foot">across EUW</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Matches indexed (14d)</div>
        <div class="stat-value">${formatShort(o.totals.matchesIndexed)}</div>
        <div class="stat-foot">${formatShort(o.totals.hoursPlayed)} hours played</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Avg game duration</div>
        <div class="stat-value">${fmtDuration(o.overall.avgGameDuration)}</div>
        <div class="stat-foot">across all queues</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Avg KDA</div>
        <div class="stat-value">${o.overall.avgKDA.toFixed(2)}</div>
        <div class="stat-foot">${o.overall.avgKills.toFixed(1)} / ${o.overall.avgDeaths.toFixed(1)} / ${o.overall.avgAssists.toFixed(1)}</div>
      </div>
    </section>
  `;
}

function renderTopChampions(champs) {
  return horizontalBars(
    champs.map((c) => ({
      label: c.championName,
      leftHtml: `
        <div class="hbar-champ">
          <span class="hbar-champ-icon">
            <img src="${championIconUrl(c.championId)}" alt="" onerror="this.style.display='none'" />
          </span>
          <span class="hbar-champ-name">${escapeHtml(c.championName)}</span>
          <span class="hbar-champ-role">${escapeHtml(c.role || '')}</span>
        </div>
      `,
      value: c.games,
      badge: `${c.winRate.toFixed(1)}% WR`,
    })),
    {
      format: (r) => `${formatShort(r.value)} games`,
    }
  );
}

function renderLeaderboard(rows) {
  return `
    <table class="leaderboard">
      <thead>
        <tr>
          <th>#</th>
          <th>Player</th>
          <th>Tier</th>
          <th class="num">LP</th>
          <th class="num">Win rate</th>
          <th>Most played</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map((r, i) => `
            <tr data-platform="euw1" data-riot-id="${escapeHtml(r.gameName)}#${escapeHtml(r.tagLine)}">
              <td class="rank-num">${i + 1}</td>
              <td><strong>${escapeHtml(r.gameName)}</strong> <span class="tag">#${escapeHtml(r.tagLine)}</span></td>
              <td><span class="tier-pill ${r.tier.toLowerCase()}">${titleCase(r.tier)}</span></td>
              <td class="num">${r.lp.toLocaleString()}</td>
              <td class="num">${r.winRate.toFixed(1)}%</td>
              <td>
                <span class="lb-champ">
                  <img src="${championIconUrl(r.championId)}" alt="" onerror="this.style.display='none'" />
                </span>
              </td>
            </tr>
          `)
          .join('')}
      </tbody>
    </table>
  `;
}

function renderExamples() {
  return `
    <section class="empty-cta">
      <h2>Look up a summoner</h2>
      <p>Type a Riot ID like <strong>Caps#EUW</strong> in the search bar, or try one of these:</p>
      <div class="examples">
        ${EXAMPLES.map(
          (e) =>
            `<button data-riot-id="${escapeHtml(e.riotId)}" data-platform="${escapeHtml(e.platform)}">${escapeHtml(e.riotId)}</button>`
        ).join('')}
      </div>
    </section>
  `;
}

function bindExamples(view) {
  view.querySelectorAll('.examples button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const riotId = btn.dataset.riotId;
      const platform = btn.dataset.platform;
      location.hash = `#/summoner/${platform}/${encodeURIComponent(riotId)}`;
    });
  });
}

function bindLeaderboard(view) {
  view.querySelectorAll('.leaderboard tbody tr[data-riot-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const platform = row.dataset.platform;
      const riotId = row.dataset.riotId;
      location.hash = `#/summoner/${platform}/${encodeURIComponent(riotId)}`;
    });
  });
}

function titleCase(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}
