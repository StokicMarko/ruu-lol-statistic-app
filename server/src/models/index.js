import { sequelize } from '../config/database.js';
import { Summoner } from './Summoner.js';
import { Match } from './Match.js';

Summoner.hasMany(Match, { foreignKey: 'puuid', sourceKey: 'puuid' });
Match.belongsTo(Summoner, { foreignKey: 'puuid', targetKey: 'puuid' });

export { sequelize, Summoner, Match };
