const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const welcomeRepo = require('../database/welcomeRepo');
const welcomeService = require('../services/welcomeService');
const { createErrorEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('welcometest')
    .setDescription('Preview the personalized welcome card')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        embeds: [createErrorEmbed('SERVER ONLY', 'Welcome cards can only be previewed in a server.')],
        ephemeral: true
      });
    }

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
      return interaction.reply({
        embeds: [createErrorEmbed('ACCESS DENIED', 'You need the **Manage Server** permission to test welcome cards.')],
        ephemeral: true
      });
    }

    await interaction.deferReply();
    const settings = welcomeRepo.getSettings(interaction.guild.id);
    const member = await interaction.guild.members.fetch(interaction.user.id);
    const payload = await welcomeService.buildWelcomePayload(member, settings);
    await interaction.editReply(payload);
  }
};
