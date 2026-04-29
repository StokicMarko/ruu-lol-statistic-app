import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config/index.js';
import { sequelize } from './models/index.js';
import { healthRouter } from './routes/health.js';
import { summonerRouter } from './routes/summoner.js';
import { matchesRouter } from './routes/matches.js';
import { statsRouter } from './routes/stats.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/health', healthRouter);
app.use('/api/summoner', summonerRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/stats', statsRouter);

app.use(notFound);
app.use(errorHandler);

async function start() {
  await sequelize.sync();
  app.listen(config.port, () => {
    const banner = config.mockMode
      ? '[mock mode — no Riot API key set, serving fixtures]'
      : '[live mode — Riot API key detected]';
    console.log(`Ruu server listening on http://localhost:${config.port} ${banner}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
