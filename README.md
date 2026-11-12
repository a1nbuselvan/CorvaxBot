# Corvax Welcome Bot

Corvax welcomes new Discord members with a personalized ID-style image card and an optional custom greeting.

## Features

- Member avatar, username, server name, and member count on the welcome card.
- Configurable welcome channel and message.
- `/welcometest` preview for server managers.
- SQLite-backed settings, stored separately for each server.

## Commands

| Command | Description |
| --- | --- |
| `/setwelcome` | View or update the welcome channel, greeting, and enabled status. |
| `/welcometest` | Preview the welcome message and card. |
| `/help` | Show command and placeholder help. |

Supported greeting placeholders: `{user}` (mention), `{username}`, `{server}`, `{count}`, and `{number}` (member-count alias).

## Setup

1. Install Node.js 20, then install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`. Set `DISCORD_TOKEN` and `CLIENT_ID`; optionally set `GUILD_ID` for guild-only command deployment during development.

3. In the Discord Developer Portal, enable the **Server Members Intent** for the bot. Invite it with the `bot` and `applications.commands` scopes and permissions to view channels, send messages, embed links, and attach files.

4. Register the slash commands:

   ```sh
   npm run deploy
   ```

5. Start the bot:

   ```sh
   npm start
   ```

6. In your server, configure the channel with `/setwelcome channel:#welcome`, then run `/welcometest` to preview the card.

The bot must remain running to process joins. Keep `.env` private; it contains the bot token.

## CogitHost deployment

1. Create a Node.js server on CogitHost and select Node.js 20. If Node.js 20 is not available in the panel, confirm its supported runtime before proceeding; this project targets Node 20.
2. Upload the project contents into the server root (usually `/home/container`), not into an extra nested project folder. Include `index.js`, `package.json`, `package-lock.json`, and `src/`. Do not upload `.env` or `node_modules/`.
3. Configure the startup command as `npm start` and install dependencies with `npm ci` in the panel's console or install-command setting.
4. Add `DISCORD_TOKEN` and `CLIENT_ID` as server environment variables in the panel. Optionally add `GUILD_ID` for guild-only slash command registration. Do not put the token in source code or commit it.
5. Register slash commands once by running `npm run deploy` from the server root. Then start or restart the bot and check the console for its ready/login message.
6. In the Discord Developer Portal, enable the **Server Members Intent**. Invite the bot with the `bot` and `applications.commands` scopes and permissions to view channels, send messages, embed links, and attach files.

The SQLite database is created under `data/` by default. Confirm the free server retains files across restarts/redeployments, and back up the database if you need to preserve server settings. Free hosting plans may have usage limits or interruptions, so continuous uptime is not guaranteed.

This bot connects outbound to Discord's Gateway and does not need an inbound web port.

## Development

Run the test suite with:

```sh
npm test
```
