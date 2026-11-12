const welcomeService = require('../services/welcomeService');
const logger = require('../utils/logger');

module.exports = {
  name: 'guildMemberAdd',
  once: false,
  async execute(member) {
    logger.info(`New member joined ${member.guild.name}: ${member.user.tag}`);
    await welcomeService.handleMemberJoin(member);
  }
};
