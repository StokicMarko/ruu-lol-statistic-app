import { Router } from 'express';
import { config } from '../config/index.js';
import { Match } from '../models/index.js';
import { getMatchById, getMatchIds } from '../helpers/riotApi.js';
import { mockMatchDetail, mockMatchHistory } from '../helpers/mockData.js';

export const matchesRouter = Router();

// GET /api/matches/by-puuid/:puuid?platform=euw1&count=20
matchesRouter.get('/by-puuid/:puuid', async (req, res, next) => {
  try {
    const { puuid } = req.params;
    const platform = req.query.platform || config.defaultPlatform;
    const count = Math.min(Number(req.query.count) || 20, 100);

    if (config.mockMode) {
      const matches = mockMatchHistory(puuid, count);
      for (const m of matches) await Match.upsert(m);
      return res.json({ source: 'mock', matches });
    }

    const ids = await getMatchIds(puuid, platform, { count });
    const matches = [];
    for (const id of ids) {
      const detail = await getMatchById(id, platform);
      const me = detail.info.participants.find((p) => p.puuid === puuid);
      if (!me) continue;
      const flat = {
        matchId: detail.metadata.matchId,
        puuid,
        queueId: detail.info.queueId,
        gameMode: detail.info.gameMode,
        gameDuration: detail.info.gameDuration,
        gameCreation: detail.info.gameCreation,
        championName: me.championName,
        championId: me.championId,
        win: me.win,
        kills: me.kills,
        deaths: me.deaths,
        assists: me.assists,
        cs: (me.totalMinionsKilled || 0) + (me.neutralMinionsKilled || 0),
        visionScore: me.visionScore,
        goldEarned: me.goldEarned,
        raw: detail,
      };
      await Match.upsert(flat);
      matches.push(flat);
    }
    res.json({ source: 'riot', matches });
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/:matchId?platform=euw1
matchesRouter.get('/:matchId', async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const platform = req.query.platform || config.defaultPlatform;

    if (config.mockMode) {
      return res.json({ source: 'mock', detail: mockMatchDetail(matchId) });
    }

    const detail = await getMatchById(matchId, platform);
    res.json({ source: 'riot', detail });
  } catch (err) {
    next(err);
  }
});
