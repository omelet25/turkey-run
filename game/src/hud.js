// hud.js — everything that is not the world: the HUD (score, distance,
// feather lives, stage name, the farmer-o-meter), floating feedback
// popups, stage banners, and the title / end / pause screens.

import { PALETTE, plainText, roundRect, signText } from './art.js';

export function createHud() {
  return {
    popups: [],
    banner: null,

    addPopup(text, x, y, color = PALETTE.gold) {
      this.popups.push({ text, x, y, color, t: 0 });
    },

    showBanner(text, sub) {
      this.banner = { text, sub, t: 0 };
    },

    update(dt) {
      for (const p of this.popups) {
        p.t += dt;
        p.y -= 42 * dt;
      }
      this.popups = this.popups.filter((p) => p.t < 1.1);
      if (this.banner) {
        this.banner.t += dt;
        if (this.banner.t > 2.4) this.banner = null;
      }
    },

    drawPopups(ctx) {
      for (const p of this.popups) {
        ctx.globalAlpha = Math.max(0, 1 - p.t / 1.1);
        signText(ctx, p.text, p.x, p.y, 34, p.color);
      }
      ctx.globalAlpha = 1;
    },

    drawBanner(ctx, w) {
      if (!this.banner) return;
      const t = this.banner.t;
      const alpha = t < 0.25 ? t / 0.25 : t > 2 ? Math.max(0, (2.4 - t) / 0.4) : 1;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(42,22,8,0.72)';
      ctx.fillRect(0, 268, w, 118);
      signText(ctx, this.banner.text, w / 2, 312, 54, PALETTE.gold);
      plainText(ctx, this.banner.sub, w / 2, 358, 24, PALETTE.cream);
      ctx.globalAlpha = 1;
    },
  };
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(42,22,8,0.66)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
}

function drawFeather(ctx, x, y, size, lost) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.6);
  ctx.fillStyle = lost ? 'rgba(120,110,100,0.5)' : '#d9823f';
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.34, size, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lost ? 'rgba(120,110,100,0.5)' : '#a34d24';
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.35, size * 0.18, size * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The in-game HUD. `game` carries score, distanceM, lives, stageName and
// the farmer's gap (0..900) for the proximity gauge.
export function drawHud(ctx, w, game) {
  panel(ctx, 18, 16, 348, 104);
  plainText(ctx, 'SCORE', 40, 42, 21, '#f0c98a', 'left');
  plainText(ctx, String(game.score).padStart(6, '0'), 40, 82, 40, PALETTE.cream, 'left');
  plainText(ctx, 'DIST', 218, 42, 21, '#f0c98a', 'left');
  plainText(ctx, `${Math.floor(game.distanceM)}m`, 218, 82, 34, PALETTE.cream, 'left');

  // Feather lives.
  panel(ctx, 382, 16, 168, 104);
  plainText(ctx, 'FEATHERS', 466, 42, 19, '#f0c98a', 'center');
  for (let i = 0; i < 3; i++) {
    drawFeather(ctx, 424 + i * 44, 84, 22, i >= game.lives);
  }

  // Stage name, top right.
  panel(ctx, w - 336, 16, 318, 56);
  plainText(ctx, game.stageName, w - 177, 45, 25, PALETTE.gold, 'center');

  // The farmer-o-meter: how close dinner is to being served.
  const gx = w - 336;
  const gy = 88;
  panel(ctx, gx, gy, 318, 32);
  const closeness = 1 - Math.min(1, Math.max(0, (game.farmerGap - 30) / 620));
  ctx.fillStyle = closeness > 0.72 ? PALETTE.red : closeness > 0.45 ? PALETTE.orange : '#7a9a3d';
  roundRect(ctx, gx + 8, gy + 8, (318 - 16) * closeness, 16, 8);
  ctx.fill();
  plainText(ctx, 'FARMER', gx + 159, gy + 17, 17, PALETTE.cream, 'center');
}

export function drawTitle(ctx, w, h) {
  // A translucent harvest-moon disc behind the title.
  ctx.fillStyle = 'rgba(255,240,190,0.85)';
  ctx.beginPath();
  ctx.ellipse(w / 2, 300, 300, 205, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,190,0.35)';
  ctx.beginPath();
  ctx.ellipse(w / 2, 300, 348, 244, 0, 0, Math.PI * 2);
  ctx.fill();

  signText(ctx, 'TURKEY TROT', w / 2, 218, 104, PALETTE.red);
  plainText(ctx, 'Escape the Feast!', w / 2, 300, 46, PALETTE.ink);
  plainText(ctx, 'The farmer wants you for Thanksgiving dinner.', w / 2, 352, 25, PALETTE.ink);
  plainText(ctx, 'Run 2,000 m to the Freedom Woods — do not get caught!', w / 2, 384, 25, PALETTE.ink);

  panel(ctx, 280, 424, 720, 100);
  plainText(ctx, 'SPACE / CLICK — jump      ↓ / HOLD — duck & hide in the hay', w / 2, 458, 21, PALETTE.cream);
  plainText(ctx, 'Dodge ovens & cleavers. Grab corn. Watch the farmer-o-meter!', w / 2, 492, 21, PALETTE.cream);
  signText(ctx, 'CLICK or press ENTER to run!', w / 2, 742, 34, PALETTE.gold);
}

export function drawEnd(ctx, w, h, result) {
  ctx.fillStyle = 'rgba(30,16,6,0.55)';
  ctx.fillRect(0, 0, w, h);
  panel(ctx, 290, 150, 700, 470);
  if (result.escaped) {
    signText(ctx, 'YOU ESCAPED!', w / 2, 238, 72, '#9dc45e');
    plainText(ctx, 'You burst through the fence into the Freedom Woods.', w / 2, 300, 25, PALETTE.cream);
    plainText(ctx, 'The farmer is having lentils for Thanksgiving.', w / 2, 334, 25, PALETTE.cream);
  } else {
    signText(ctx, 'CAUGHT!', w / 2, 238, 76, PALETTE.red);
    plainText(ctx, 'The farmer finally got his Thanksgiving turkey…', w / 2, 300, 25, PALETTE.cream);
    plainText(ctx, 'Better luck next year. Run faster, hide smarter!', w / 2, 334, 25, PALETTE.cream);
  }
  plainText(ctx, `SCORE  ${result.score}`, w / 2, 408, 40, PALETTE.gold);
  plainText(ctx, `Distance ${Math.floor(result.distanceM)} m   ·   Corn ${result.corn}   ·   Close calls ${result.closeCalls}`, w / 2, 458, 24, PALETTE.cream);
  signText(ctx, 'CLICK or press ENTER to run again!', w / 2, 548, 31, PALETTE.gold);
}

export function drawPaused(ctx, w, h) {
  ctx.fillStyle = 'rgba(30,16,6,0.5)';
  ctx.fillRect(0, 0, w, h);
  signText(ctx, 'PAUSED', w / 2, h / 2 - 16, 64, PALETTE.cream);
  plainText(ctx, 'Press P to keep running', w / 2, h / 2 + 40, 24, PALETTE.cream);
}
