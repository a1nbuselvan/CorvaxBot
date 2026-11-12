const { commandMap } = require('../commands');
const { createErrorEmbed } = require('../utils/embeds');
const logger = require('../utils/logger');

async function reportCommandError(interaction, error) {
  logger.error(`Error executing command /${interaction.commandName}:`, error);
  const response = {
    embeds: [createErrorEmbed('EXECUTION ERROR', 'There was an error while executing this command.')],
    ephemeral: true
  };

  try {
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response);
    } else {
      await interaction.reply(response);
    }
  } catch (responseError) {
    logger.error(`Failed to report error for /${interaction.commandName}:`, responseError);
  }
}

module.exports = {
  name: 'interactionCreate',
  once: false,
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) return;

    const command = commandMap.get(interaction.commandName);
    if (!command) {
      await interaction.reply({
        content: 'This command is no longer registered.',
        ephemeral: true
      });
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      await reportCommandError(interaction, error);
    }
  }
};
