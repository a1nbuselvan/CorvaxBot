const { getDb } = require('./db');

const SETTINGS_COLUMNS = new Set(['channel_id', 'message', 'enabled']);

const welcomeRepo = {
  /**
   * Retrieves or initializes guild welcome configuration.
   * @param {string} guildId
   * @returns {object}
   */
  getSettings(guildId) {
     if (typeof guildId !== 'string' || guildId.length === 0) {
       throw new TypeError('guildId must be a non-empty string.');
     }

    const db = getDb();
     db.prepare('INSERT OR IGNORE INTO welcome_settings (guild_id) VALUES (?)').run(guildId);
     return db.prepare('SELECT * FROM welcome_settings WHERE guild_id = ?').get(guildId);
  },

  /**
   * Updates welcome configuration for a guild.
   * @param {string} guildId
   * @param {object} updates
   */
  updateSettings(guildId, updates) {
     if (typeof guildId !== 'string' || guildId.length === 0) {
       throw new TypeError('guildId must be a non-empty string.');
     }
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
      throw new TypeError('Welcome settings updates must be an object.');
    }

    const entries = Object.entries(updates);
    if (entries.length === 0) return;
    for (const [key, value] of entries) {
      if (!SETTINGS_COLUMNS.has(key)) {
        throw new TypeError(`Unsupported welcome setting: ${key}`);
      }
      if (key === 'channel_id' && value !== null && typeof value !== 'string') {
        throw new TypeError('channel_id must be a string or null.');
      }
      if (key === 'message' && typeof value !== 'string') {
        throw new TypeError('message must be a string.');
      }
      if (key === 'enabled' && value !== 0 && value !== 1) {
        throw new TypeError('enabled must be 0 or 1.');
      }
    }

    const db = getDb();
    welcomeRepo.getSettings(guildId);
    const setClauses = entries.map(([key]) => `${key} = ?`).join(', ');
    const values = [...entries.map(([, value]) => value), guildId];

    db.prepare(`
      UPDATE welcome_settings
      SET ${setClauses}, updated_at = CURRENT_TIMESTAMP
      WHERE guild_id = ?
    `).run(...values);
  }
};

module.exports = welcomeRepo;
