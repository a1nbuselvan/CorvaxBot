const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { initDatabase, closeDb } = require('../src/database/db');
const welcomeRepo = require('../src/database/welcomeRepo');
const welcomeService = require('../src/services/welcomeService');
const { generateWelcomeCard } = require('../src/canvas/welcomeCard');
const guildMemberAdd = require('../src/events/guildMemberAdd');

describe('Corvax Welcome Bot Suite', () => {
  before(() => {
    initDatabase(':memory:');
  });

  after(() => {
    closeDb();
  });

  it('should initialize and update guild welcome settings', () => {
    const settings = welcomeRepo.getSettings('guild_welcome_1');
    assert.equal(settings.guild_id, 'guild_welcome_1');
    assert.equal(settings.enabled, 1);
    assert.equal(settings.channel_id, null);

    welcomeRepo.updateSettings('guild_welcome_1', {
      channel_id: 'chan_welcome_101',
      message: 'Greetings {user}! Welcome to {server}! Member #{count}'
    });

    const updated = welcomeRepo.getSettings('guild_welcome_1');
    assert.equal(updated.channel_id, 'chan_welcome_101');
    assert.equal(updated.message, 'Greetings {user}! Welcome to {server}! Member #{count}');

    welcomeRepo.updateSettings('guild_welcome_1', { enabled: 0 });
    assert.equal(welcomeRepo.getSettings('guild_welcome_1').enabled, 0);
  });

  it('should reject unsupported welcome settings instead of interpolating SQL columns', () => {
    assert.throws(
      () => welcomeRepo.updateSettings('guild_welcome_2', { 'enabled = 1; --': 0 }),
      /Unsupported welcome setting/
    );
  });

  it('should format welcome message placeholders accurately', () => {
    const mockMember = {
      id: '123456789',
      user: { username: 'CyberAstronaut' },
      guild: { name: 'Galaxy Hub', memberCount: 150 }
    };

    const template = 'Welcome {user} ({username}) to {server}! You are member #{count}!';
    const formatted = welcomeService.formatMessage(template, mockMember);

    assert.equal(formatted, 'Welcome <@123456789> (CyberAstronaut) to Galaxy Hub! You are member #150!');
    assert.equal(welcomeService.formatMessage('x'.repeat(2100), mockMember).length, 2000);
  });

  it('should generate high-resolution welcome card PNG buffer', async () => {
    const buffer = await generateWelcomeCard({
      avatarURL: null,
      username: 'TestTraveler',
      serverName: 'Cyber Nexus',
      memberCount: 88
    });

    assert.ok(Buffer.isBuffer(buffer));
    assert.ok(buffer.length > 5000);
    // PNG Header: 0x89 0x50 0x4E 0x47
    assert.equal(buffer[0], 0x89);
    assert.equal(buffer[1], 0x50);
    assert.equal(buffer[2], 0x4E);
    assert.equal(buffer[3], 0x47);
  });

  it('should build clean welcome payload without buttons or clutter', async () => {
    const mockMember = {
      id: '123456789',
      user: { username: 'TestTraveler', displayAvatarURL: () => null },
      guild: { name: 'Cyber Nexus', memberCount: 88 }
    };
    const settings = { message: 'Welcome {user} to {server}!' };
    const payload = await welcomeService.buildWelcomePayload(mockMember, settings);

    assert.equal(payload.content, 'Welcome <@123456789> to Cyber Nexus!');
    assert.ok(payload.files && payload.files.length === 1);
    assert.deepEqual(payload.allowedMentions, { users: ['123456789'] });
    assert.equal(payload.components, undefined);
  });

  it('should send a welcome card when the member-join event runs', async () => {
    const sentMessages = [];
    const channel = {
      isTextBased: () => true,
      send: async (payload) => sentMessages.push(payload)
    };
    const member = {
      id: '123456789',
      user: {
        tag: 'TestTraveler#0001',
        username: 'TestTraveler',
        displayAvatarURL: () => null
      },
      guild: {
        id: 'guild_join_test',
        name: 'Cyber Nexus',
        memberCount: 89,
        channels: { cache: new Map([['chan_join_test', channel]]) }
      }
    };

    welcomeRepo.updateSettings('guild_join_test', {
      channel_id: 'chan_join_test',
      message: 'Welcome {user} to {server}!'
    });

    await guildMemberAdd.execute(member);

    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].content, 'Welcome <@123456789> to Cyber Nexus!');
    assert.equal(sentMessages[0].files.length, 1);
  });
});
