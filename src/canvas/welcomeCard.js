const { createCanvas, loadImage } = require('@napi-rs/canvas');

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function fitText(ctx, text, maxWidth) {
  const characters = Array.from(String(text || ''));
  let value = characters.join('');
  while (characters.length && ctx.measureText(value).width > maxWidth) {
    characters.pop();
    value = `${characters.join('')}…`;
  }
  return value;
}

function drawBarcode(ctx, x, y, width, height, seed) {
  let value = 0;
  for (const char of seed) value = (value * 31 + char.charCodeAt(0)) >>> 0;

  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = '#101010';
  let cursor = x + 3;
  while (cursor < x + width - 3) {
    value = (value * 1664525 + 1013904223) >>> 0;
    const barWidth = 1 + (value % 4);
    const gap = 1 + ((value >>> 8) % 3);
    ctx.fillRect(cursor, y + 3, Math.min(barWidth, x + width - 3 - cursor), height - 6);
    cursor += barWidth + gap;
  }
}

function drawScanPattern(ctx, x, y, count) {
  const columns = 21;
  const cell = 9;
  const gap = 4;
  let seed = count >>> 0;

  ctx.fillStyle = '#f9f9f6';
  ctx.fillRect(x - 12, y - 12, columns * (cell + gap) + 10, 112);
  ctx.strokeStyle = '#151515';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 12, y - 12, columns * (cell + gap) + 10, 112);
  ctx.fillStyle = '#111';
  for (let row = 0; row < 7; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      if ((seed >>> 28) < 8) {
        const height = cell + ((seed >>> 8) % 3) * 7;
        ctx.fillRect(x + column * (cell + gap), y + row * 12, cell, height);
      }
    }
  }
}

function drawFallbackPortrait(ctx, x, y, width, height, username) {
  ctx.fillStyle = '#d8d8d2';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = '#30302c';
  ctx.font = 'bold 82px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((username || '?').trim().charAt(0).toUpperCase() || '?', x + width / 2, y + height / 2);
}

async function generateWelcomeCard({ avatarURL, username, serverName, memberCount }) {
  const width = 1000;
  const height = 640;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const name = username || 'New Member';
  const parsedCount = Number(memberCount);
  const count = Number.isSafeInteger(parsedCount) && parsedCount > 0 ? parsedCount : 1;
  const serial = `CVX-${String(count).padStart(6, '0')}`;
  const card = { x: 20, y: 20, width: 960, height: 600, radius: 25 };

  ctx.fillStyle = '#e9e9e5';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, card.x, card.y, card.width, card.height, card.radius);
  ctx.fillStyle = '#f8f8f5';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, card.x, card.y, card.width, card.height, card.radius);
  ctx.clip();
  const cardSurface = ctx.createLinearGradient(card.x, card.y, card.x + card.width, card.y + card.height);
  cardSurface.addColorStop(0, '#fdfdfa');
  cardSurface.addColorStop(0.52, '#f7f7f3');
  cardSurface.addColorStop(1, '#e9e9e4');
  ctx.fillStyle = cardSurface;
  ctx.fillRect(card.x, card.y, card.width, card.height);

  const headerSurface = ctx.createLinearGradient(card.x, card.y, card.x, card.y + 48);
  headerSurface.addColorStop(0, '#ecece8');
  headerSurface.addColorStop(1, '#d6d6d1');
  ctx.fillStyle = headerSurface;
  ctx.fillRect(card.x, card.y, card.width, 48);
  ctx.fillStyle = '#111';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('CORVAX  /  COMMUNITY IDENTIFICATION', 58, 51);

  ctx.fillStyle = '#aaa';
  ctx.beginPath();
  ctx.arc(938, 44, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9e9e5';
  ctx.beginPath();
  ctx.arc(938, 44, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const portrait = { x: 58, y: 128, width: 258, height: 330 };
  const photoMat = ctx.createLinearGradient(portrait.x, portrait.y, portrait.x + portrait.width, portrait.y + portrait.height);
  photoMat.addColorStop(0, '#deded9');
  photoMat.addColorStop(1, '#bdbdb7');
  ctx.fillStyle = photoMat;
  ctx.fillRect(portrait.x - 5, portrait.y - 5, portrait.width + 10, portrait.height + 10);
  ctx.save();
  ctx.beginPath();
  ctx.rect(portrait.x, portrait.y, portrait.width, portrait.height);
  ctx.clip();
  let avatarDrawn = false;
  if (avatarURL) {
    try {
      const avatar = await loadImage(avatarURL);
      const scale = Math.max(portrait.width / avatar.width, portrait.height / avatar.height);
      const drawWidth = avatar.width * scale;
      const drawHeight = avatar.height * scale;
      ctx.drawImage(
        avatar,
        portrait.x + (portrait.width - drawWidth) / 2,
        portrait.y + (portrait.height - drawHeight) / 2,
        drawWidth,
        drawHeight
      );
      avatarDrawn = true;
    } catch {
      drawFallbackPortrait(ctx, portrait.x, portrait.y, portrait.width, portrait.height, name);
    }
  }
  if (!avatarDrawn && !avatarURL) {
    drawFallbackPortrait(ctx, portrait.x, portrait.y, portrait.width, portrait.height, name);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 1;
  ctx.strokeRect(portrait.x + 1, portrait.y + 1, portrait.width - 2, portrait.height - 2);
  ctx.strokeStyle = '#161616';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(portrait.x, portrait.y, portrait.width, portrait.height);

  ctx.fillStyle = '#111';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(serial, portrait.x, 499);

  ctx.fillStyle = '#111';
  ctx.font = '900 62px sans-serif';
  ctx.fillText('CORVAX', 350, 124);
  ctx.font = '600 19px sans-serif';
  ctx.fillText('COMMUNITY ACCESS CARD', 354, 151);

  drawBarcode(ctx, 685, 78, 238, 62, serial);

  const nameBox = { x: 350, y: 177, width: 573, height: 69 };
  ctx.strokeStyle = '#171717';
  ctx.lineWidth = 2;
  ctx.strokeRect(nameBox.x, nameBox.y, nameBox.width, nameBox.height);
  ctx.fillStyle = '#444';
  ctx.font = '600 11px sans-serif';
  ctx.fillText('AUTHORIZED MEMBER', nameBox.x + 14, nameBox.y + 17);
  ctx.fillStyle = '#111';
  ctx.font = '600 28px monospace';
  ctx.fillText(fitText(ctx, name, nameBox.width - 30), nameBox.x + 14, nameBox.y + 52);

  ctx.fillStyle = '#444';
  ctx.font = '600 12px sans-serif';
  ctx.fillText('ISSUING COMMUNITY', 350, 279);
  ctx.fillStyle = '#111';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(fitText(ctx, serverName || 'Corvax Network', 315), 350, 305);

  const countBox = { x: 700, y: 261, width: 223, height: 54 };
  ctx.strokeStyle = '#171717';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(countBox.x, countBox.y, countBox.width, countBox.height);
  ctx.fillStyle = '#111';
  ctx.font = '600 12px sans-serif';
  ctx.fillText('ROSTER POSITION', countBox.x + 10, countBox.y + 16);
  ctx.font = 'bold 21px monospace';
  ctx.fillText(`#${count.toLocaleString('en-US')}`, countBox.x + 10, countBox.y + 42);

  drawScanPattern(ctx, 365, 350, count);

  ctx.fillStyle = '#f1f1ed';
  ctx.fillRect(710, 365, 213, 86);
  ctx.strokeStyle = '#aaa';
  ctx.lineWidth = 1;
  ctx.strokeRect(710, 365, 213, 86);
  ctx.fillStyle = '#111';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('ACCESS', 726, 397);
  ctx.font = '600 13px sans-serif';
  ctx.fillText('VERIFIED MEMBER', 726, 421);
  ctx.fillStyle = '#444';
  ctx.fillRect(726, 433, 171, 2);

  ctx.fillStyle = '#111';
  ctx.fillRect(card.x, 518, card.width, 66);
  ctx.fillStyle = '#f8f8f5';
  ctx.font = '600 16px sans-serif';
  ctx.fillText('CORVAX MEMBER  •  VALID', 62, 558);

  ctx.fillStyle = '#111';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WELCOME ABOARD', 942, 606);
  ctx.textAlign = 'left';

  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1;
  roundRect(ctx, card.x, card.y, card.width, card.height, card.radius);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(80, 80, 80, 0.65)';
  ctx.lineWidth = 2;
  roundRect(ctx, card.x, card.y, card.width, card.height, card.radius);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

module.exports = {
  generateWelcomeCard
};
