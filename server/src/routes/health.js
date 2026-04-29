import { Router } from 'express';
import { config } from '../config/index.js';

export const healthRouter = Router();

healthRouter.get('/', (req, res) => {
  res.json({
    status: 'ok',
    mockMode: config.mockMode,
    defaultPlatform: config.defaultPlatform,
    defaultRegion: config.defaultRegion,
  });
});
