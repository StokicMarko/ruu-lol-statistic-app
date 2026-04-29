import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Summoner = sequelize.define('Summoner', {
  puuid: { type: DataTypes.STRING, primaryKey: true },
  gameName: { type: DataTypes.STRING, allowNull: false },
  tagLine: { type: DataTypes.STRING, allowNull: false },
  platform: { type: DataTypes.STRING, allowNull: false },
  summonerLevel: { type: DataTypes.INTEGER, defaultValue: 0 },
  profileIconId: { type: DataTypes.INTEGER, defaultValue: 0 },
  rankSolo: { type: DataTypes.STRING, defaultValue: 'UNRANKED' },
  rankFlex: { type: DataTypes.STRING, defaultValue: 'UNRANKED' },
});
