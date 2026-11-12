const { ActivityType } = require('discord.js');
const logger = require('../utils/logger');

module.exports = {
  name: 'clientReady',
  once: true,
  execute(client) {
    logger.corvax(`Logged in as ${client.user.tag} (ID: ${client.user.id})`);
    logger.corvax(`Serving ${client.guilds.cache.size} guild(s) and ${client.users.cache.size} cached user(s).`);

    client.user.setPresence({
      activities: [
        {
          name: '👋 Welcoming Members | /help',
          type: ActivityType.Custom
        }
      ],
      status: 'online'
    });
  }
};
