// Realistic-looking fixtures used when RIOT_API_KEY is not set.
// Lets the desktop app run end-to-end without a Riot dev key.

const CHAMPIONS = [
  { id: 64,  name: 'LeeSin' },
  { id: 157, name: 'Yasuo' },
  { id: 22,  name: 'Ashe' },
  { id: 103, name: 'Ahri' },
  { id: 61,  name: 'Orianna' },
  { id: 38,  name: 'Kassadin' },
  { id: 99,  name: 'Lux' },
  { id: 412, name: 'Thresh' },
  { id: 122, name: 'Darius' },
  { id: 222, name: 'Jinx' },
  { id: 41,  name: 'Gangplank' },
  { id: 875, name: 'Sett' },
  { id: 11,  name: 'MasterYi' },
  { id: 7,   name: 'LeBlanc' },
  { id: 24,  name: 'Jax' },
  { id: 53,  name: 'Blitzcrank' },
  { id: 81,  name: 'Ezreal' },
  { id: 92,  name: 'Riven' },
  { id: 105, name: 'Fizz' },
  { id: 114, name: 'Fiora' },
  { id: 142, name: 'Zoe' },
  { id: 145, name: 'Kaisa' },
  { id: 200, name: 'BelVeth' },
  { id: 201, name: 'Braum' },
  { id: 245, name: 'Ekko' },
  { id: 360, name: 'Samira' },
  { id: 421, name: 'RekSai' },
  { id: 555, name: 'Pyke' },
  { id: 777, name: 'Yone' },
  { id: 887, name: 'Gwen' },
];

const QUEUES = [
  { id: 420, mode: 'CLASSIC', label: 'Ranked Solo' },
  { id: 440, mode: 'CLASSIC', label: 'Ranked Flex' },
  { id: 400, mode: 'CLASSIC', label: 'Normal Draft' },
  { id: 450, mode: 'ARAM', label: 'ARAM' },
];

function pick(arr, seed) {
  return arr[Math.abs(seed) % arr.length];
}

// Tiny seeded PRNG so the same summoner gets the same fake history every load.
function seededRand(seed) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return h;
}

const MOCK_PROFILES = {
  'ruu#euw':       { gameName: 'Ruu',      tagLine: 'EUW', summonerLevel: 312, profileIconId: 4568, rankSolo: 'DIAMOND IV',     rankFlex: 'PLATINUM II' },
  'faker#kr1':     { gameName: 'Faker',    tagLine: 'KR1', summonerLevel: 745, profileIconId: 6,    rankSolo: 'CHALLENGER I',   rankFlex: 'UNRANKED'    },
  'caps#euw':      { gameName: 'Caps',     tagLine: 'EUW', summonerLevel: 521, profileIconId: 4027, rankSolo: 'CHALLENGER I',   rankFlex: 'UNRANKED'    },
  'rekkles#euw':   { gameName: 'Rekkles',  tagLine: 'EUW', summonerLevel: 612, profileIconId: 4858, rankSolo: 'CHALLENGER I',   rankFlex: 'MASTER I'    },
  'jankos#euw':    { gameName: 'Jankos',   tagLine: 'EUW', summonerLevel: 488, profileIconId: 1392, rankSolo: 'CHALLENGER I',   rankFlex: 'UNRANKED'    },
  'perkz#euw':     { gameName: 'Perkz',    tagLine: 'EUW', summonerLevel: 561, profileIconId: 4843, rankSolo: 'GRANDMASTER I',  rankFlex: 'UNRANKED'    },
  'doublelift#na1':{ gameName: 'Doublelift', tagLine: 'NA1', summonerLevel: 802, profileIconId: 1399, rankSolo: 'GRANDMASTER I', rankFlex: 'UNRANKED'   },
  'bjergsen#na1':  { gameName: 'Bjergsen', tagLine: 'NA1', summonerLevel: 698, profileIconId: 4569, rankSolo: 'CHALLENGER I',   rankFlex: 'UNRANKED'    },
  'showmaker#kr1': { gameName: 'ShowMaker', tagLine: 'KR1', summonerLevel: 521, profileIconId: 5350, rankSolo: 'CHALLENGER I',  rankFlex: 'UNRANKED'    },
  'chovy#kr1':     { gameName: 'Chovy',    tagLine: 'KR1', summonerLevel: 487, profileIconId: 5588, rankSolo: 'CHALLENGER I',   rankFlex: 'UNRANKED'    },
  'zeus#kr1':      { gameName: 'Zeus',     tagLine: 'KR1', summonerLevel: 415, profileIconId: 6201, rankSolo: 'CHALLENGER I',   rankFlex: 'UNRANKED'    },
  'hans sama#euw': { gameName: 'Hans Sama', tagLine: 'EUW', summonerLevel: 532, profileIconId: 4915, rankSolo: 'CHALLENGER I',  rankFlex: 'DIAMOND I'   },
};

export function mockAccount(gameName, tagLine, platform) {
  const key = `${gameName.toLowerCase()}#${tagLine.toLowerCase()}`;
  const profile = MOCK_PROFILES[key] || {
    gameName,
    tagLine,
    summonerLevel: 30 + (hashString(key) % 400),
    profileIconId: 1 + (hashString(key) % 28),
    rankSolo: pick(
      ['UNRANKED', 'BRONZE II', 'SILVER I', 'GOLD III', 'PLATINUM IV', 'EMERALD II'],
      hashString(key)
    ),
    rankFlex: 'UNRANKED',
  };
  const puuid = `mock-${hashString(key).toString(36)}-${platform}`;
  return { puuid, platform, ...profile };
}

export function mockMatchHistory(puuid, count = 20) {
  const rng = seededRand(hashString(puuid));
  const now = Date.now();
  const matches = [];
  for (let i = 0; i < count; i++) {
    const champion = pick(CHAMPIONS, Math.floor(rng() * 1e9));
    const queue = pick(QUEUES, Math.floor(rng() * 1e9));
    const win = rng() > 0.45;
    const duration = 900 + Math.floor(rng() * 1500);
    const kills = Math.floor(rng() * 14);
    const deaths = Math.floor(rng() * 9);
    const assists = Math.floor(rng() * 18);
    matches.push({
      matchId: `MOCK_${puuid}_${i}`,
      puuid,
      queueId: queue.id,
      gameMode: queue.mode,
      gameDuration: duration,
      gameCreation: now - i * (3600_000 + Math.floor(rng() * 7200_000)),
      championName: champion.name,
      championId: champion.id,
      win,
      kills,
      deaths,
      assists,
      cs: Math.floor(80 + rng() * 220),
      visionScore: Math.floor(10 + rng() * 60),
      goldEarned: Math.floor(8000 + rng() * 12000),
      queueLabel: queue.label,
    });
  }
  return matches;
}

export function mockMatchDetail(matchId) {
  const seed = hashString(matchId);
  const rng = seededRand(seed);
  const teams = [100, 200].map((teamId) => ({
    teamId,
    win: teamId === 100 ? rng() > 0.5 : rng() <= 0.5,
    participants: Array.from({ length: 5 }, (_, i) => {
      const champion = pick(CHAMPIONS, seed + teamId + i);
      return {
        riotIdGameName: `Player${teamId / 100}${i + 1}`,
        riotIdTagline: 'EUW',
        championName: champion.name,
        championId: champion.id,
        kills: Math.floor(rng() * 14),
        deaths: Math.floor(rng() * 9),
        assists: Math.floor(rng() * 18),
        cs: Math.floor(80 + rng() * 220),
        goldEarned: Math.floor(8000 + rng() * 12000),
        visionScore: Math.floor(10 + rng() * 60),
      };
    }),
  }));
  return {
    matchId,
    gameDuration: 900 + Math.floor(rng() * 1500),
    gameMode: 'CLASSIC',
    teams,
  };
}
