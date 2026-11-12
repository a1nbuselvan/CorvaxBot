const { SlashCommandBuilder } = require('discord.js');
const { createBaseEmbed } = require('../utils/embeds');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Learn how to use Corvax Welcome Bot'),

  async execute(interaction) {
    const embed = createBaseEmbed(
      '👋 CORVAX WELCOME BOT',
      `**Corvax** welcomes new members with a personalized welcome image card and custom greeting message.\n\n` +
      `### 🛠️ Commands\n` +
      `• \`/setwelcome\` — Set the welcome channel and custom greeting text.\n` +
      `  *Example:* \`/setwelcome channel:#welcome message:Welcome {user} to {server}! Member #{count} 🎉\`\n\n` +
      `• \`/welcometest\` — Preview how the welcome card looks right now in chat!\n\n` +
      `• \`/help\` — View this guide.\n\n` +
      `### 🏷️ Template Placeholders\n` +
      `• \`{user}\` — Mentions the member (e.g. @Alice)\n` +
      `• \`{username}\` — Member's name\n` +
      `• \`{server}\` — Name of your server\n` +
      `• \`{count}\` or \`{number}\` — Total member count`,
      config.colors.primary
    );

    await interaction.reply({ embeds: [embed] });
  }
};
