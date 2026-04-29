// Realistic-looking server-wide aggregate stats for the home dashboard.
// Numbers are fabricated but in the right ballpark for EUW so the dashboard
// reads like a real Blitz-style overview.

const TOP_CHAMPIONS = [
  { id: 222, name: 'Jinx',      role: 'ADC' },
  { id: 64,  name: 'LeeSin',    role: 'JNG' },
  { id: 157, name: 'Yasuo',     role: 'MID' },
  { id: 412, name: 'Thresh',    role: 'SUP' },
  { id: 122, name: 'Darius',    role: 'TOP' },
  { id: 99,  name: 'Lux',       role: 'SUP' },
  { id: 103, name: 'Ahri',      role: 'MID' },
  { id: 22,  name: 'Ashe',      role: 'ADC' },
  { id: 875, name: 'Sett',      role: 'TOP' },
  { id: 41,  name: 'Gangplank', role: 'TOP' },
  { id: 11,  name: 'MasterYi',  role: 'JNG' },
  { id: 7,   name: 'LeBlanc',   role: 'MID' },
];

const QUEUES = [
  { id: 420, label: 'Ranked Solo',  share: 0.42 },
  { id: 450, label: 'ARAM',         share: 0.18 },
  { id: 440, label: 'Ranked Flex',  share: 0.15 },
  { id: 400, label: 'Normal Draft', share: 0.13 },
  { id: 430, label: 'Normal Blind', share: 0.06 },
  { id: 700, label: 'Clash',        share: 0.04 },
  { id: 900, label: 'URF',          share: 0.02 },
];

// Approximate Solo Queue rank distribution on EUW (% of ranked players).
const RANK_DIST = [
  { tier: 'IRON',        percentage: 4.1  },
  { tier: 'BRONZE',      percentage: 19.3 },
  { tier: 'SILVER',      percentage: 23.2 },
  { tier: 'GOLD',        percentage: 22.5 },
  { tier: 'PLATINUM',    percentage: 18.0 },
  { tier: 'EMERALD',     percentage: 8.5  },
  { tier: 'DIAMOND',     percentage: 3.4  },
  { tier: 'MASTER',      percentage: 0.72 },
  { tier: 'GRANDMASTER', percentage: 0.21 },
  { tier: 'CHALLENGER',  percentage: 0.07 },
];

const LEADERBOARD = [
  { gameName: 'Caps',       tagLine: 'EUW',  tier: 'CHALLENGER', lp: 1247, winRate: 58.4, championId: 103 },
  { gameName: 'Rekkles',    tagLine: 'EUW',  tier: 'CHALLENGER', lp: 1189, winRate: 56.2, championId: 22  },
  { gameName: 'Jankos',     tagLine: 'EUW',  tier: 'CHALLENGER', lp: 1124, winRate: 55.0, championId: 64  },
  { gameName: 'Hans Sama',  tagLine: 'EUW',  tier: 'CHALLENGER', lp: 1078, winRate: 54.7, championId: 222 },
  { gameName: 'Bwipo',      tagLine: 'EUW',  tier: 'CHALLENGER', lp: 1041, winRate: 53.9, championId: 122 },
  { gameName: 'Mikyx',      tagLine: 'EUW',  tier: 'CHALLENGER', lp: 1018, winRate: 53.1, championId: 412 },
  { gameName: 'Perkz',      tagLine: 'EUW',  tier: 'GRANDMASTER', lp: 987,  winRate: 52.6, championId: 7   },
  { gameName: 'Wunder',     tagLine: 'EUW',  tier: 'GRANDMASTER', lp: 962,  winRate: 52.0, championId: 41  },
  { gameName: 'Upset',      tagLine: 'EUW',  tier: 'GRANDMASTER', lp: 944,  winRate: 51.7, championId: 222 },
  { gameName: 'Larssen',    tagLine: 'EUW',  tier: 'GRANDMASTER', lp: 928,  winRate: 51.3, championId: 157 },
];

function dailyVolume(days = 14) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(today.getTime() - i * 86_400_000);
    const dow = day.getDay();
    // Weekends ~+18%, slow ramp through the window, deterministic noise
    const weekendBoost = (dow === 0 || dow === 6) ? 1.18 : 1.0;
    const seasonal = 1 + (days - 1 - i) * 0.004;
    const noise = 0.94 + ((day.getDate() * 13 + day.getMonth() * 7) % 13) / 100;
    const count = Math.round(845_000 * weekendBoost * seasonal * noise);
    const dateStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    out.push({ date: dateStr, count });
  }
  return out;
}

export function mockServerOverview(platform = 'euw1') {
  const matchesPerDay = dailyVolume(14);
  const totalMatches14d = matchesPerDay.reduce((s, d) => s + d.count, 0);

  const topChampions = TOP_CHAMPIONS.map((c, i) => {
    // Decreasing volume, plausible 47–53% winrates
    const games = Math.round(195_000 - i * 12_500 - (i % 4) * 4_200);
    const winRate = 47 + ((c.id * 7) % 65) / 10;
    const pickRate = (games / totalMatches14d) * 100 * 5; // up-weight (each match has 10 picks)
    return {
      championId: c.id,
      championName: c.name,
      role: c.role,
      games,
      winRate: Math.round(winRate * 10) / 10,
      pickRate: Math.round(pickRate * 10) / 10,
    };
  });

  const queueDistribution = QUEUES.map((q) => ({
    queueId: q.id,
    label: q.label,
    count: Math.round(totalMatches14d * q.share),
    percentage: Math.round(q.share * 1000) / 10,
  }));

  return {
    platform,
    generatedAt: new Date().toISOString(),
    totals: {
      summonersTracked: 1_287_443,
      matchesIndexed: totalMatches14d,
      hoursPlayed: Math.round(totalMatches14d * 1672 / 3600),
    },
    overall: {
      winRate: 50.0,            // it's PvP — always 50%
      avgGameDuration: 1672,    // seconds, ~27:52
      avgKills: 11.4,
      avgDeaths: 11.4,
      avgAssists: 24.8,
      avgKDA: 3.18,
      avgCs: 168,
      avgVisionScore: 27,
    },
    matchesPerDay,
    topChampions,
    queueDistribution,
    rankDistribution: RANK_DIST,
    leaderboard: LEADERBOARD,
  };
}
