import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Match = sequelize.define('Match', {
  matchId: { type: DataTypes.STRING, primaryKey: true },
  puuid: { type: DataTypes.STRING, allowNull: false },
  queueId: { type: DataTypes.INTEGER },
  gameMode: { type: DataTypes.STRING },
  gameDuration: { type: DataTypes.INTEGER },
  gameCreation: { type: DataTypes.BIGINT },
  championName: { type: DataTypes.STRING },
  championId: { type: DataTypes.INTEGER },
  win: { type: DataTypes.BOOLEAN },
  kills: { type: DataTypes.INTEGER },
  deaths: { type: DataTypes.INTEGER },
  assists: { type: DataTypes.INTEGER },
  cs: { type: DataTypes.INTEGER },
  visionScore: { type: DataTypes.INTEGER },
  goldEarned: { type: DataTypes.INTEGER },
  raw: { type: DataTypes.JSON },
});
