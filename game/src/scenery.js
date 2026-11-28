// scenery.js — paints the world: skies, backdrops, the ground, and every
// obstacle, pickup and hiding place the turkey meets. All of it is drawn
// with canvas paths; there are no image assets in the game.

import { PALETTE, ellipse, leaf, paintSky, roundRect } from './art.js';

// Deterministic decoration hash: the same stretch of world always grows
// the same tufts and pebbles, without spending the course RNG.
function hash(n) {
  let x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export function drawBackground(ctx, world, w, h, groundY) {
  const stage = world.stage;
  const cam = world.cameraX;

  if (stage === 2) {
    paintSky(ctx, w, h, PALETTE.skyKitchenTop, PALETTE.skyKitchenBottom);
    drawKitchenWall(ctx, w, groundY, cam);
  } else if (stage === 1) {
    paintSky(ctx, w, h, PALETTE.skyYardTop, PALETTE.skyYardBottom);
    drawSun(ctx, w - 220, 120, 52);
    drawHills(ctx, w, groundY, cam * 0.25, '#c96a35', 120);
    drawWindmill(ctx, w, groundY, cam * 0.45);
    drawBarn(ctx, w, groundY, cam * 0.45, 1.15);
  } else {
    paintSky(ctx, w, h, PALETTE.skyFarmTop, PALETTE.skyFarmBottom);
    drawSun(ctx, w - 200, 110, 58);
    drawHills(ctx, w, groundY, cam * 0.2, '#d98a44', 100);
    drawHills(ctx, w, groundY, cam * 0.4, '#c4742f', 60);
    drawBarn(ctx, w, groundY, cam * 0.45, 0.85);
  }

  drawGround(ctx, world, w, h, groundY);
}

function drawSun(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(255,236,170,0.55)';
  ellipse(ctx, x, y, r * 1.7, r * 1.7);
  ctx.fill();
  ctx.fillStyle = '#ffdf7e';
  ellipse(ctx, x, y, r, r);
  ctx.fill();
}

function drawHills(ctx, w, groundY, offset, color, height) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  const period = 620;
  const start = Math.floor(offset / period) - 1;
  for (let i = start; i < start + Math.ceil(w / period) + 2; i++) {
    const x = i * period - offset;
    ctx.quadraticCurveTo(x + period * 0.5, groundY - height - hash(i) * 40, x + period, groundY);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, w, groundY, offset, scale) {
  const period = 2100;
  const i = Math.floor(offset / period);
  const x = w - ((offset - i * period) % period) - 260 * scale;
  if (x < -340 || x > w + 60) return;
  const base = groundY - 40;
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-90, -120, 180, 120);
  ctx.fillStyle = '#7e2718';
  ctx.beginPath();
  ctx.moveTo(-104, -120);
  ctx.lineTo(0, -178);
  ctx.lineTo(104, -120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(-26, -84, 52, 84);
  ctx.strokeStyle = '#7e2718';
  ctx.lineWidth = 6;
  ctx.strokeRect(-26, -84, 52, 84);
  ctx.beginPath();
  ctx.moveTo(-26, -84);
  ctx.lineTo(26, 0);
  ctx.moveTo(26, -84);
  ctx.lineTo(-26, 0);
  ctx.stroke();
  ctx.restore();
}

function drawWindmill(ctx, w, groundY, offset) {
  const period = 2600;
  const i = Math.floor(offset / period);
  const x = w - ((offset - i * period) % period) - 120;
  if (x < -160 || x > w + 160) return;
  const base = groundY - 30;
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 34, base);
  ctx.lineTo(x, base - 210);
  ctx.moveTo(x + 34, base);
  ctx.lineTo(x, base - 210);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, base - 216);
  ctx.rotate(offset * 0.002);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 7;
  for (let k = 0; k < 4; k++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -62);
    ctx.stroke();
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-10, -62, 20, 34);
  }
  ctx.restore();
}

function drawKitchenWall(ctx, w, groundY, cam) {
  // A window onto the night, a shelf of jars, hanging pans: home, sweet oven.
  ctx.fillStyle = 'rgba(255,220,160,0.16)';
  ctx.fillRect(0, groundY - 330, w, 330);
  const period = 460;
  const start = Math.floor((cam * 0.5) / period) - 1;
  for (let i = start; i < start + Math.ceil(w / period) + 2; i++) {
    const x = i * period - cam * 0.5;
    if (i % 2 === 0) {
      // Window with a moon.
      ctx.fillStyle = '#2c2440';
      roundRect(ctx, x + 60, groundY - 320, 150, 170, 8);
      ctx.fill();
      ctx.strokeStyle = '#4a2f22';
      ctx.lineWidth = 8;
      roundRect(ctx, x + 60, groundY - 320, 150, 170, 8);
      ctx.stroke();
      ctx.fillStyle = '#f2e6bd';
      ellipse(ctx, x + 160, groundY - 268, 24, 24);
      ctx.fill();
    } else {
      // Shelf with jars and a hanging pan.
      ctx.fillStyle = '#4a2f22';
      ctx.fillRect(x + 30, groundY - 210, 220, 12);
      ctx.fillStyle = '#c96a2e';
      roundRect(ctx, x + 60, groundY - 252, 40, 42, 6);
      ctx.fill();
      ctx.fillStyle = '#7a9a3d';
      roundRect(ctx, x + 120, groundY - 246, 34, 36, 6);
      ctx.fill();
      ctx.fillStyle = '#888';
      ellipse(ctx, x + 216, groundY - 168, 26, 30);
      ctx.fill();
      ctx.fillRect(x + 210, groundY - 214, 12, 22);
    }
  }
  // Tile band.
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.fillRect(0, groundY - 96, w, 6);
}

function drawGround(ctx, world, w, h, groundY) {
  const stage = world.stage;
  const cam = world.cameraX;
  const colors = [
    [PALETTE.groundFarm, PALETTE.groundFarmDark],
    [PALETTE.groundYard, PALETTE.groundYardDark],
    [PALETTE.groundKitchen, PALETTE.groundKitchenDark],
  ][stage];
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = colors[1];
  ctx.fillRect(0, groundY, w, 8);

  if (stage === 2) {
    // Checkerboard kitchen floor, scrolling with the world.
    const tile = 64;
    const start = Math.floor(cam / tile) - 1;
    ctx.fillStyle = 'rgba(255,243,214,0.13)';
    for (let i = start; i < start + Math.ceil(w / tile) + 2; i++) {
      if (i % 2 === 0) ctx.fillRect(i * tile - cam, groundY + 10, tile, 30);
      else ctx.fillRect(i * tile - cam, groundY + 44, tile, 30);
    }
    return;
  }

  // Dirt speckles and grass tufts, placed by world segment.
  const seg = 46;
  const start = Math.floor(cam / seg) - 1;
  for (let i = start; i < start + Math.ceil(w / seg) + 2; i++) {
    const x = i * seg - cam;
    const r = hash(i);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ellipse(ctx, x + r * 30, groundY + 26 + r * 40, 9 + r * 10, 4);
    ctx.fill();
    if (r > 0.55) {
      ctx.strokeStyle = stage === 0 ? '#8a7a2d' : '#6f7f2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 8, groundY + 6);
      ctx.lineTo(x + 4, groundY - 8 - r * 6);
      ctx.moveTo(x + 14, groundY + 6);
      ctx.lineTo(x + 16, groundY - 10 - r * 5);
      ctx.stroke();
    }
  }
}

export function drawEntity(ctx, e, sx, groundY) {
  switch (e.kind) {
    case 'fence': return drawFence(ctx, sx, groundY, e.w, e.h);
    case 'haybale': return drawHaybale(ctx, sx, groundY, e.w, e.h);
    case 'pumpkin': return drawPumpkin(ctx, sx, groundY, e.w, e.h);
    case 'crate': return drawCrate(ctx, sx, groundY, e.w, e.h);
    case 'branch': return drawBranch(ctx, sx, groundY, e.w);
    case 'oven': return drawOven(ctx, sx, groundY, e.w, e.h);
    case 'stool': return drawStool(ctx, sx, groundY, e.w, e.h);
    case 'cleaver': return drawCleaver(ctx, sx, groundY, e.w);
    case 'haystack': return drawHaystack(ctx, sx, groundY, e.w);
    case 'bush': return drawBush(ctx, sx, groundY, e.w);
    case 'sacks': return drawSacks(ctx, sx, groundY, e.w);
    case 'corn': return drawCorn(ctx, sx, groundY, e);
  }
}

function drawFence(ctx, x, groundY, w, h) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x + 6, groundY - h, 12, h);
  ctx.fillRect(x + w - 18, groundY - h, 12, h);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, groundY - h + 12, w, 11);
  ctx.fillRect(x, groundY - 26, w, 11);
}

function drawHaybale(ctx, x, groundY, w, h) {
  const cx = x + w / 2;
  const cy = groundY - h / 2;
  ctx.fillStyle = '#dfa83e';
  ellipse(ctx, cx, cy, w / 2, h / 2);
  ctx.fill();
  ctx.strokeStyle = '#b57f24';
  ctx.lineWidth = 4;
  for (const r of [0.72, 0.45, 0.2]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, (w / 2) * r, (h / 2) * r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawPumpkin(ctx, x, groundY, w, h) {
  const cx = x + w / 2;
  ctx.fillStyle = '#e87e2c';
  ellipse(ctx, cx, groundY - h / 2, w / 2, h / 2);
  ctx.fill();
  ctx.strokeStyle = '#c25e18';
  ctx.lineWidth = 3;
  for (const dx of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * w * 0.5, groundY - h / 2, w * 0.18, h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d7031';
  ctx.fillRect(cx - 4, groundY - h - 6, 8, 12);
}

function drawCrate(ctx, x, groundY, w, h) {
  ctx.fillStyle = '#b0824a';
  ctx.fillRect(x, groundY - h, w, h);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.strokeRect(x + 3, groundY - h + 3, w - 6, h - 6);
  ctx.beginPath();
  ctx.moveTo(x + 4, groundY - h + 4);
  ctx.lineTo(x + w - 4, groundY - 4);
  ctx.moveTo(x + w - 4, groundY - h + 4);
  ctx.lineTo(x + 4, groundY - 4);
  ctx.stroke();
}

function drawBranch(ctx, x, groundY, w) {
  const bottom = groundY - 74;
  ctx.fillStyle = '#6b421d';
  ctx.beginPath();
  ctx.moveTo(x - 30, bottom - 66);
  ctx.quadraticCurveTo(x + w / 2, bottom - 40, x + w + 30, bottom - 60);
  ctx.lineTo(x + w + 30, bottom - 22);
  ctx.quadraticCurveTo(x + w / 2, bottom - 6, x - 30, bottom - 26);
  ctx.closePath();
  ctx.fill();
  const colors = ['#c2502a', '#e87e2c', '#d9a441'];
  for (let i = 0; i < 7; i++) {
    leaf(ctx, x + 8 + i * (w / 7), bottom - 44 + (i % 2) * 16, 15, i * 0.9, colors[i % 3]);
  }
}

function drawOven(ctx, x, groundY, w, h) {
  ctx.fillStyle = '#3c3f45';
  roundRect(ctx, x, groundY - h, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#2b2d31';
  ctx.fillRect(x + w - 26, groundY - h - 34, 14, 36);
  // Door with a fire glowing inside.
  ctx.fillStyle = '#191a1c';
  roundRect(ctx, x + 16, groundY - h + 26, w - 32, h - 44, 8);
  ctx.fill();
  const glow = ctx.createLinearGradient(0, groundY - 40, 0, groundY - h + 30);
  glow.addColorStop(0, '#ff9a3c');
  glow.addColorStop(1, '#c63b26');
  ctx.fillStyle = glow;
  roundRect(ctx, x + 24, groundY - h + 34, w - 48, h - 60, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, x + w / 2, groundY - 22, 16, 7);
  ctx.fill();
  ctx.fillStyle = '#c63b26';
  ctx.font = "bold 17px Georgia, 'Times New Roman', serif";
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, groundY - h + 16);
}

function drawStool(ctx, x, groundY, w, h) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, groundY - h, w, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 6, groundY - h + 12, 9, h - 12);
  ctx.fillRect(x + w - 15, groundY - h + 12, 9, h - 12);
  ctx.fillRect(x + 6, groundY - 20, w - 12, 7);
}

function drawCleaver(ctx, x, groundY, w) {
  const bottom = groundY - 74;
  // A rail across the top of the kitchen, and the cleaver hanging from it.
  ctx.fillStyle = '#2b2d31';
  ctx.fillRect(x - 40, 96, w + 80, 10);
  ctx.strokeStyle = '#2b2d31';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, 106);
  ctx.lineTo(x + w / 2, bottom - 108);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#6b421d';
  roundRect(ctx, x + w / 2 - 8, bottom - 112, 16, 44, 7);
  ctx.fill();
  // Blade.
  ctx.fillStyle = '#c9ccd4';
  ctx.beginPath();
  ctx.moveTo(x + 6, bottom - 70);
  ctx.lineTo(x + w - 6, bottom - 70);
  ctx.lineTo(x + w - 6, bottom);
  ctx.quadraticCurveTo(x + w / 2, bottom + 12, x + 6, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(x + 14, bottom - 62, 10, 48);
}

function drawHaystack(ctx, x, groundY, w) {
  const cx = x + w / 2;
  ctx.fillStyle = '#dfa83e';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(cx, groundY - 190, x + w, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b57f24';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 18 + i * 8, groundY - 12 - i * 6);
    ctx.quadraticCurveTo(cx, groundY - 120 - i * 18, x + w - 18 - i * 8, groundY - 12 - i * 6);
    ctx.stroke();
  }
  // Pitchfork leaning on the stack.
  ctx.strokeStyle = '#6b421d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w - 12, groundY);
  ctx.lineTo(x + w + 22, groundY - 92);
  ctx.stroke();
  ctx.strokeStyle = '#9a9da6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w + 12, groundY - 84);
  ctx.lineTo(x + w + 22, groundY - 96);
  ctx.lineTo(x + w + 32, groundY - 84);
  ctx.stroke();
}

function drawBush(ctx, x, groundY, w) {
  const colors = ['#b5502a', '#d1702f', '#a34d24', '#e87e2c'];
  for (let i = 0; i < 9; i++) {
    const bx = x + 18 + (i % 3) * (w / 3) + hash(i * 7) * 14;
    const by = groundY - 26 - Math.floor(i / 3) * 30 - hash(i) * 8;
    ctx.fillStyle = colors[i % 4];
    ellipse(ctx, bx, by, 30, 24);
    ctx.fill();
  }
  ctx.strokeStyle = '#5d3a1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, groundY);
  ctx.lineTo(x + w / 2, groundY - 30);
  ctx.stroke();
}

function drawSacks(ctx, x, groundY, w) {
  ctx.fillStyle = '#d9c39a';
  roundRect(ctx, x + 8, groundY - 58, 62, 58, 12);
  ctx.fill();
  roundRect(ctx, x + w - 70, groundY - 58, 62, 58, 12);
  ctx.fill();
  roundRect(ctx, x + w / 2 - 32, groundY - 104, 64, 60, 12);
  ctx.fill();
  ctx.fillStyle = '#8a6f42';
  ctx.font = "bold 15px Georgia, 'Times New Roman', serif";
  ctx.textAlign = 'center';
  ctx.fillText('FLOUR', x + w / 2, groundY - 72);
}

function drawCorn(ctx, x, groundY, e) {
  if (e.taken) return;
  const cy = groundY - 36 - (e.lift || 0);
  ctx.save();
  ctx.translate(x + 17, cy);
  ctx.rotate(0.5);
  ctx.fillStyle = '#7a9a3d';
  ctx.beginPath();
  ctx.ellipse(-8, 10, 7, 16, 0.5, 0, Math.PI * 2);
  ctx.ellipse(8, 10, 7, 16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5b93f';
  ctx.beginPath();
  ctx.ellipse(0, -2, 11, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d99a26';
  for (let r = -12; r <= 12; r += 8) {
    ctx.fillRect(-10, r, 20, 2.4);
  }
  ctx.restore();
}

// The front tufts of a hiding place, drawn over the turkey so a ducking
// turkey really looks tucked inside it.
export function drawHideFront(ctx, e, sx, groundY) {
  if (e.kind === 'haystack') {
    ctx.strokeStyle = '#c98f2b';
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const x = sx + 16 + i * 16;
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.quadraticCurveTo(x + 6, groundY - 40, x + (i % 2 ? 14 : -4), groundY - 62 - (i % 3) * 10);
      ctx.stroke();
    }
  } else if (e.kind === 'bush') {
    const colors = ['#b5502a', '#d1702f', '#e87e2c'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = colors[i % 3];
      ellipse(ctx, sx + 24 + i * 26, groundY - 18, 24, 18);
      ctx.fill();
    }
  } else if (e.kind === 'sacks') {
    ctx.fillStyle = '#cbb384';
    roundRect(ctx, sx + 30, groundY - 40, 90, 40, 10);
    ctx.fill();
  }
}
