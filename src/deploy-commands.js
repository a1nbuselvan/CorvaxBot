const { REST, Routes } = require('discord.js');
const { commands } = require('./commands/index');
const config = require('./config');
const logger = require('./utils/logger');

async function deploy() {
  if (!config.token || !config.clientId) {
    throw new Error('Missing DISCORD_TOKEN or CLIENT_ID in environment variables.');
  }

  const rest = new REST({ version: '10' }).setToken(config.token);
  const payload = commands.map(cmd => cmd.data.toJSON());
  logger.info(`Started refreshing ${payload.length} application (/) commands.`);

  if (config.guildId) {
    logger.info(`Deploying commands to guild ${config.guildId}.`);
    await rest.put(
      Routes.applicationGuildCommands(config.clientId, config.guildId),
      { body: payload }
    );
    logger.corvax(`Successfully deployed ${payload.length} commands to guild ${config.guildId}!`);
  } else {
    logger.info('Deploying commands globally...');
    await rest.put(
      Routes.applicationCommands(config.clientId),
      { body: payload }
    );
    logger.corvax(`Successfully deployed ${payload.length} commands globally!`);
  }
}

if (require.main === module) {
  deploy().catch(error => {
    logger.error('Failed to deploy slash commands:', error);
    process.exitCode = 1;
  });
}

module.exports = deploy;
