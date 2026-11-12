const { AttachmentBuilder } = require('discord.js');
const welcomeRepo = require('../database/welcomeRepo');
const { generateWelcomeCard } = require('../canvas/welcomeCard');
const logger = require('../utils/logger');

const welcomeService = {
  /**
   * Formats a welcome message template. The result respects Discord's message limit.
   * @param {string} template
   * @param {import('discord.js').GuildMember} member
   * @returns {string}
   */
  formatMessage(template, member) {
    if (!template) return '';

    const count = String(member.guild.memberCount);
    const replacements = {
      user: `<@${member.id}>`,
      username: member.user.username,
      server: member.guild.name,
      count,
      number: count
    };
    const formatted = template.replace(/\{(user|username|server|count|number)\}/g, (_tag, key) => replacements[key]);
    if (formatted.length <= 2000) return formatted;

    let truncated = '';
    for (const character of formatted) {
      if (truncated.length + character.length > 1999) break;
      truncated += character;
    }
    return `${truncated}…`;
  },

  /**
   * Builds the welcome message payload (just the message and welcome card image).
   * @param {import('discord.js').GuildMember} member
   * @param {object} settings
   * @returns {Promise<import('discord.js').MessageCreateOptions>}
   */
  async buildWelcomePayload(member, settings) {
    const avatarURL = member.user.displayAvatarURL({ extension: 'png', size: 512 });
    const cardBuffer = await generateWelcomeCard({
      avatarURL,
      username: member.user.username,
      serverName: member.guild.name,
      memberCount: member.guild.memberCount
    });

    const attachment = new AttachmentBuilder(cardBuffer, { name: 'corvax-welcome.png' });
    const formattedMessage = this.formatMessage(settings.message, member);

    return {
      content: formattedMessage || `Welcome to ${member.guild.name}, <@${member.id}>! 🎉`,
      files: [attachment],
      allowedMentions: { users: [member.id] }
    };
  },

  /**
   * Handles a real new member join.
   * @param {import('discord.js').GuildMember} member
   */
  async handleMemberJoin(member) {
    try {
      const settings = welcomeRepo.getSettings(member.guild.id);
      if (!settings.enabled) return;

      if (!settings.channel_id) {
        logger.debug(`Welcome enabled in ${member.guild.name} but no welcome channel set. Use /setwelcome.`);
        return;
      }

      const welcomeChannel = member.guild.channels.cache.get(settings.channel_id);
      if (!welcomeChannel || !welcomeChannel.isTextBased()) {
        logger.warn(`Configured welcome channel ${settings.channel_id} not found or not text-based.`);
        return;
      }

      const payload = await this.buildWelcomePayload(member, settings);
      await welcomeChannel.send(payload);

      logger.info(`Sent welcome card for ${member.user.tag} in ${member.guild.name}`);
    } catch (err) {
      logger.error('Error handling member join welcome:', err);
    }
  }
};

module.exports = welcomeService;
