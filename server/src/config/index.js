import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..', '..');

export const config = {
  port: Number(process.env.PORT) || 4000,
  riotApiKey: process.env.RIOT_API_KEY || '',
  defaultPlatform: process.env.DEFAULT_PLATFORM || 'euw1',
  defaultRegion: process.env.DEFAULT_REGION || 'europe',
  databasePath: path.resolve(
    serverRoot,
    process.env.DATABASE_PATH || './src/data/ruu.sqlite'
  ),
  get mockMode() {
    return !this.riotApiKey;
  },
};
