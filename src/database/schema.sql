-- Corvax Welcome Bot - Minimal SQLite Database

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS welcome_settings (
  guild_id TEXT PRIMARY KEY,
  channel_id TEXT DEFAULT NULL,
  message TEXT NOT NULL DEFAULT 'Welcome to {server}, {user}! You are member #{count}!',
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
