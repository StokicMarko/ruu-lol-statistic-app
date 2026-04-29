import axios from 'axios';
import { config } from '../config/index.js';

// Maps a platform routing value (euw1, na1, ...) to its regional cluster
// (europe, americas, ...) used by the match-v5 endpoints.
const PLATFORM_TO_REGION = {
  euw1: 'europe',
  eun1: 'europe',
  tr1: 'europe',
  ru: 'europe',
  na1: 'americas',
  br1: 'americas',
  la1: 'americas',
  la2: 'americas',
  oc1: 'sea',
  jp1: 'asia',
  kr: 'asia',
};

export function regionFor(platform) {
  return PLATFORM_TO_REGION[platform] || config.defaultRegion;
}

function client(host) {
  return axios.create({
    baseURL: `https://${host}.api.riotgames.com`,
    timeout: 8000,
    headers: { 'X-Riot-Token': config.riotApiKey },
  });
}

export async function getAccountByRiotId(gameName, tagLine, platform) {
  const region = regionFor(platform);
  const { data } = await client(region).get(
    `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`
  );
  return data;
}

export async function getSummonerByPuuid(puuid, platform) {
  const { data } = await client(platform).get(
    `/lol/summoner/v4/summoners/by-puuid/${puuid}`
  );
  return data;
}

export async function getRankedEntries(summonerId, platform) {
  const { data } = await client(platform).get(
    `/lol/league/v4/entries/by-summoner/${summonerId}`
  );
  return data;
}

export async function getMatchIds(puuid, platform, { count = 20, start = 0 } = {}) {
  const region = regionFor(platform);
  const { data } = await client(region).get(
    `/lol/match/v5/matches/by-puuid/${puuid}/ids`,
    { params: { count, start } }
  );
  return data;
}

export async function getMatchById(matchId, platform) {
  const region = regionFor(platform);
  const { data } = await client(region).get(
    `/lol/match/v5/matches/${matchId}`
  );
  return data;
}
