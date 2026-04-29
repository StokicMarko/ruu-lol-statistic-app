import { Router } from 'express';
import { config } from '../config/index.js';
import { Summoner } from '../models/index.js';
import {
  getAccountByRiotId,
  getRankedEntries,
  getSummonerByPuuid,
} from '../helpers/riotApi.js';
import { mockAccount } from '../helpers/mockData.js';

export const summonerRouter = Router();

// GET /api/summoner/:gameName/:tagLine?platform=euw1
summonerRouter.get('/:gameName/:tagLine', async (req, res, next) => {
  try {
    const { gameName, tagLine } = req.params;
    const platform = req.query.platform || config.defaultPlatform;

    if (config.mockMode) {
      const summoner = mockAccount(gameName, tagLine, platform);
      await Summoner.upsert(summoner);
      return res.json({ source: 'mock', summoner });
    }

    const account = await getAccountByRiotId(gameName, tagLine, platform);
    const profile = await getSummonerByPuuid(account.puuid, platform);
    const ranked = await getRankedEntries(profile.id, platform);
    const solo = ranked.find((r) => r.queueType === 'RANKED_SOLO_5x5');
    const flex = ranked.find((r) => r.queueType === 'RANKED_FLEX_SR');

    const summoner = {
      puuid: account.puuid,
      gameName: account.gameName,
      tagLine: account.tagLine,
      platform,
      summonerLevel: profile.summonerLevel,
      profileIconId: profile.profileIconId,
      rankSolo: solo ? `${solo.tier} ${solo.rank}` : 'UNRANKED',
      rankFlex: flex ? `${flex.tier} ${flex.rank}` : 'UNRANKED',
    };
    await Summoner.upsert(summoner);
    res.json({ source: 'riot', summoner });
  } catch (err) {
    next(err);
  }
});
