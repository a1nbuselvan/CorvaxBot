const config = require('../config');

const levels = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
};

const threshold = levels[config.logLevel.toLowerCase()] ?? levels.info;

// ANSI terminal colors
const colors = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  bold: '\x1b[1m'
};

function formatTime() {
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

const logger = {
  debug(...args) {
    if (threshold <= levels.debug) {
      console.log(`${colors.dim}[${formatTime()}]${colors.reset} ${colors.cyan}[DEBUG]${colors.reset}`, ...args);
    }
  },

  info(...args) {
    if (threshold <= levels.info) {
      console.log(`${colors.dim}[${formatTime()}]${colors.reset} ${colors.green}[INFO]${colors.reset} `, ...args);
    }
  },

  warn(...args) {
    if (threshold <= levels.warn) {
      console.warn(`${colors.dim}[${formatTime()}]${colors.reset} ${colors.yellow}[WARN]${colors.reset} `, ...args);
    }
  },

  error(...args) {
    if (threshold <= levels.error) {
      console.error(`${colors.dim}[${formatTime()}]${colors.reset} ${colors.red}[ERROR]${colors.reset}`, ...args);
    }
  },

  corvax(...args) {
    if (threshold <= levels.info) {
      console.log(`${colors.dim}[${formatTime()}]${colors.reset} ${colors.magenta}${colors.bold}[CORVAX]${colors.reset} `, ...args);
    }
  }
};

module.exports = logger;
