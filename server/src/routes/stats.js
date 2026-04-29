import { Router } from 'express';
import { config } from '../config/index.js';
import { mockServerOverview } from '../helpers/mockStats.js';
import { Match, Summoner } from '../models/index.js';

export const statsRouter = Router();

// GET /api/stats/overview?platform=euw1
//
// In mock mode this returns a fully-fabricated EUW dashboard payload.
// In live mode it falls back to whatever has been cached locally so far,
// since aggregating real server-wide stats would require pre-indexed data
// well beyond a personal Riot API key.
statsRouter.get('/overview', async (req, res, next) => {
  try {
    const platform = req.query.platform || config.defaultPlatform;

    if (config.mockMode) {
      return res.json({ source: 'mock', overview: mockServerOverview(platform) });
    }

    const [summonersTracked, matchesIndexed] = await Promise.all([
      Summoner.count({ where: { platform } }),
      Match.count(),
    ]);

    res.json({
      source: 'cache',
      overview: {
        platform,
        generatedAt: new Date().toISOString(),
        totals: { summonersTracked, matchesIndexed, hoursPlayed: 0 },
        overall: null,
        matchesPerDay: [],
        topChampions: [],
        queueDistribution: [],
        rankDistribution: [],
        leaderboard: [],
        note:
          'Live mode only reports counts of locally cached data. Look up summoners to populate.',
      },
    });
  } catch (err) {
    next(err);
  }
});
