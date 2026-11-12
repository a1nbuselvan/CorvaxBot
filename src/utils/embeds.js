const { EmbedBuilder } = require('discord.js');
const config = require('../config');

/**
 * Creates a base EmbedBuilder pre-configured with Corvax branding.
 * @param {string} [title]
 * @param {string} [description]
 * @param {number} [color]
 * @returns {EmbedBuilder}
 */
function createBaseEmbed(title = '', description = '', color = config.colors.primary) {
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTimestamp()
    .setFooter({
      text: 'Corvax Community System'
    });

  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);

  return embed;
}

function createSuccessEmbed(title, description) {
  return createBaseEmbed(`✨ ${title}`, description, config.colors.success);
}

function createErrorEmbed(title, description) {
  return createBaseEmbed(`⚠️ ${title}`, description, config.colors.danger);
}

module.exports = {
  createBaseEmbed,
  createSuccessEmbed,
  createErrorEmbed
};
