# Corvax Bot

A Discord bot that welcomes new members with a custom message and ID-style card.

## Setup

1. Install Node.js 20.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your `DISCORD_TOKEN` and `CLIENT_ID`.
4. Enable the Server Members Intent in the Discord Developer Portal.
5. Run `npm run deploy` to register slash commands.
6. Run `npm start` to start the bot.

Keep your `.env` file private. The bot uses SQLite to store welcome settings.

## Commands

- `/setwelcome` configures the welcome channel and message.
- `/welcometest` previews the welcome card.
- `/help` shows command help.
