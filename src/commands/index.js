const setwelcome = require('./setwelcome');
const welcometest = require('./welcometest');
const help = require('./help');

const commands = [
  setwelcome,
  welcometest,
  help
];

const commandMap = new Map();
for (const cmd of commands) {
  commandMap.set(cmd.data.name, cmd);
}

module.exports = {
  commands,
  commandMap
};
