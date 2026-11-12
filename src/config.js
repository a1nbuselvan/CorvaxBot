const path = require('path');
require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN || '',
  clientId: process.env.CLIENT_ID || '',
  guildId: process.env.GUILD_ID || null,
  databasePath: process.env.DATABASE_PATH || path.join(__dirname, '../data/corvax.sqlite'),
  logLevel: process.env.LOG_LEVEL || 'info',
  colors: {
    primary: 0x9D4EDD,
    success: 0x06D6A0,
    danger: 0xEF476F
  }
};
