const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');
const welcomeRepo = require('../database/welcomeRepo');
const { createSuccessEmbed, createBaseEmbed, createErrorEmbed } = require('../utils/embeds');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setwelcome')
    .setDescription('Configure the welcome channel and greeting message')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(opt =>
      opt
        .setName('channel')
        .setDescription('The channel where welcome cards will be sent')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false)
    )
    .addStringOption(opt =>
      opt
        .setName('message')
        .setDescription('Custom welcome text. Supports {user}, {username}, {server}, {count}, {number}')
        .setMaxLength(1500)
        .setRequired(false)
    )
    .addBooleanOption(opt =>
      opt
        .setName('enabled')
        .setDescription('Enable or disable welcome messages')
        .setRequired(false)
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        embeds: [createErrorEmbed('SERVER ONLY', 'Welcome settings can only be configured in a server.')],
        ephemeral: true
      });
    }

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
      return interaction.reply({
        embeds: [createErrorEmbed('ACCESS DENIED', 'You need the **Manage Server** permission to configure welcome settings.')],
        ephemeral: true
      });
    }

    const guildId = interaction.guild.id;
    const channel = interaction.options.getChannel('channel');
    const message = interaction.options.getString('message');
    const enabled = interaction.options.getBoolean('enabled');

    const updates = {};
    if (channel) {
      const botMember = interaction.guild.members.me;
      const permissions = botMember ? channel.permissionsFor(botMember) : null;
      const requiredPermissions = [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AttachFiles
      ];
      if (!permissions?.has(requiredPermissions)) {
        return interaction.reply({
          embeds: [createErrorEmbed('MISSING CHANNEL PERMISSIONS', 'I need View Channel, Send Messages, and Attach Files permissions in that channel.')],
          ephemeral: true
        });
      }
      updates.channel_id = channel.id;
    }
    if (message !== null) updates.message = message;
    if (enabled !== null) updates.enabled = enabled ? 1 : 0;

    if (Object.keys(updates).length === 0) {
      // Just display current settings
      const current = welcomeRepo.getSettings(guildId);
      const embed = createBaseEmbed(
        '⚙️ CURRENT WELCOME CONFIGURATION',
        `**Status:** ${current.enabled ? '🟢 Enabled' : '🔴 Disabled'}\n` +
        `**Welcome Channel:** ${current.channel_id ? `<#${current.channel_id}>` : '*Not set yet*'}\n\n` +
        `**Greeting Message:**\n\`${current.message}\`\n\n` +
        `*To change, use \`/setwelcome channel:#welcome\` or test with \`/welcometest\`.*`,
        config.colors.primary
      );
      return interaction.reply({ embeds: [embed] });
    }

    welcomeRepo.updateSettings(guildId, updates);
    const updated = welcomeRepo.getSettings(guildId);

    const embed = createSuccessEmbed(
      'WELCOME SETTINGS UPDATED',
      `Your welcome configuration has been saved successfully!\n\n` +
      `• **Status:** ${updated.enabled ? '🟢 Enabled' : '🔴 Disabled'}\n` +
      `• **Welcome Channel:** ${updated.channel_id ? `<#${updated.channel_id}>` : '*Not set*'}\n` +
      `• **Message:** \`${updated.message}\`\n\n` +
      `*Tip: Type \`/welcometest\` to see an instant preview!*`
    );

    return interaction.reply({ embeds: [embed] });
  }
};
