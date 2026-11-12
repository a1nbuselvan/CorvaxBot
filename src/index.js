const { Client, GatewayIntentBits } = require('discord.js');
const { initDatabase, closeDb } = require('./database/db');
const config = require('./config');
const logger = require('./utils/logger');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const events = [
  require('./events/ready'),
  require('./events/guildMemberAdd'),
  require('./events/interactionCreate')
];

let isShuttingDown = false;

function shutdown(reason, exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info(`Shutting down Corvax Welcome Bot (${reason}).`);

  try {
    client.destroy();
  } catch (error) {
    logger.error('Failed to disconnect Discord client cleanly:', error);
    exitCode = 1;
  }

  try {
    closeDb();
  } catch (error) {
    logger.error('Failed to close database cleanly:', error);
    exitCode = 1;
  }

  process.exitCode = exitCode;
}

for (const event of events) {
  client[event.once ? 'once' : 'on'](event.name, (...args) => event.execute(...args));
}

client.on('error', error => logger.error('Discord client error:', error));
client.on('warn', warning => logger.warn('Discord client warning:', warning));

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', reason => {
  logger.error('Unhandled promise rejection:', reason);
  shutdown('unhandled rejection', 1);
});
process.on('uncaughtException', error => {
  logger.error('Uncaught exception:', error);
  shutdown('uncaught exception', 1);
});

try {
  if (!config.token) {
    throw new Error('DISCORD_TOKEN is missing. Add it to your .env file before starting the bot.');
  }

  initDatabase();
  logger.info('Connecting Corvax Welcome Bot to Discord Gateway...');
  client.login(config.token).catch(error => {
    logger.error('Failed to log in to Discord:', error);
    shutdown('login failure', 1);
  });
} catch (error) {
  logger.error('Failed to start Corvax Welcome Bot:', error);
  shutdown('startup failure', 1);
}

module.exports = client;
