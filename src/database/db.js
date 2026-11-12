const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const config = require('../config');
const logger = require('../utils/logger');

let dbInstance = null;

/**
 * Initializes and returns the SQLite database instance.
 * @param {string} [customPath] - Optional override path (useful for testing)
 * @returns {Database.Database}
 */
function initDatabase(customPath) {
  if (dbInstance) {
    if (!customPath) {
      return dbInstance;
    }
    closeDb();
  }

  const dbPath = customPath || config.databasePath;

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  logger.info(`Connecting to SQLite database at: ${dbPath}`);
  const db = new Database(dbPath);

  try {
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    db.pragma('synchronous = NORMAL');

    const schemaPath = path.join(__dirname, 'schema.sql');
    db.exec(fs.readFileSync(schemaPath, 'utf8'));
  } catch (error) {
    try {
      db.close();
    } catch (closeError) {
      logger.error('Failed to close database after initialization error:', closeError);
    }
    throw error;
  }

  logger.info('Database initialized with WAL mode and schema applied.');

  dbInstance = db;
  return db;
}

/**
 * Gets the active database instance.
 * @returns {Database.Database}
 */
function getDb() {
  if (!dbInstance) {
    return initDatabase();
  }
  return dbInstance;
}

/**
 * Closes the database connection.
 */
function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    logger.info('Database connection closed.');
  }
}

module.exports = {
  initDatabase,
  getDb,
  closeDb
};
