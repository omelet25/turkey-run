// main.js — Turkey Trot: Escape the Feast!
// A side-scrolling escape run. The turkey flees the farmer through the
// farm, the barnyard and the kitchen itself; 2,000 m wins its freedom.
// This module wires the pieces together: input, the turkey, the farmer's
// brain, the scrolling world, the HUD and the screen-to-screen flow.

import { createRng } from './rng.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createWorld, STAGES, ESCAPE_DISTANCE_M } from './world.js';
import { drawBackground, drawEntity, drawHideFront } from './scenery.js';
import { createHud, drawHud, drawTitle, drawEnd, drawPaused } from './hud.js';
import { readStaging, applyStaging } from './staging.js';

const W = 1280;
const H = 800;
const GROUND_Y = 648;
const TURKEY_X = 330;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const input = createInput(canvas);
const audio = createAudio();
const hud = createHud();

const game = {
  phase: 'title', // 'title' | 'play' | 'end'
  paused: false,
  score: 0,
  scoreFloat: 0,
  corn: 0,
  closeCalls: 0,
  lives: 3,
  result: null,
  slowTimer: 0,
  shakeTimer: 0,
  hiddenNow: false,
  rng: createRng(20261126),
  turkey: createTurkey(TURKEY_X),
  farmer: null,
  world: null,
};
game.farmer = createFarmer(game.rng);
game.world = createWorld(game.rng);

function resetRun(seed) {
  game.rng = createRng(seed);
  game.farmer = createFarmer(game.rng);
  game.world = createWorld(game.rng);
  game.turkey.reset(GROUND_Y);
  game.score = 0;
  game.scoreFloat = 0;
  game.corn = 0;
  game.closeCalls = 0;
  game.lives = 3;
  game.result = null;
  game.slowTimer = 0;
  game.shakeTimer = 0;
  game.hiddenNow = false;
  game.paused = false;
  hud.popups = [];
  hud.banner = null;
}

function startRun() {
  resetRun((Date.now() % 90000) + 17);
  game.phase = 'play';
  hud.showBanner('MAPLEWOOD FARM', 'Run! The farmer is right behind you!');
}

function endRun(escaped) {
  game.phase = 'end';
  game.result = {
    escaped,
    score: game.score,
    distanceM: game.world.distanceM,
    corn: game.corn,
    closeCalls: game.closeCalls,
  };
  if (escaped) {
    audio.escaped();
  } else {
    game.farmer.gap = 66;
    audio.caught();
  }
}

function currentSpeed() {
  const world = game.world;
  let speed = Math.min(770, 428 + world.stage * 46 + world.distanceM * 0.05);
  if (game.slowTimer > 0) speed *= 0.45;
  return speed;
}

function handlePresses() {
  for (const action of input.takePresses()) {
    audio.unlock();
    if (game.phase === 'title') {
      if (action === 'jump' || action === 'confirm') startRun();
    } else if (game.phase === 'end') {
      if (action === 'jump' || action === 'confirm') startRun();
    } else if (game.phase === 'play') {
      if (action === 'jump' && !game.paused) game.turkey.jump(audio);
      if (action === 'pause') game.paused = !game.paused;
    }
  }
}

function updatePlay(dt) {
  const turkey = game.turkey;
  const world = game.world;
  const farmer = game.farmer;

  if (game.slowTimer > 0) game.slowTimer -= dt;
  if (game.shakeTimer > 0) game.shakeTimer -= dt;

  const wantDuck = input.held.duck || input.pointerDucking();
  turkey.update(dt, wantDuck);
  const speed = currentSpeed();
  world.update(dt, speed);

  const check = world.checkTurkey(turkey, GROUND_Y);
  game.hiddenNow = check.hidden;

  if (check.corn > 0) {
    game.corn += check.corn;
    game.scoreFloat += 50 * check.corn;
    hud.addPopup(`+${50 * check.corn}`, turkey.x + 60, GROUND_Y - 190);
    audio.corn();
  }

  if (check.hit && !turkey.invincible) {
    game.lives -= 1;
    turkey.stumble();
    farmer.onTurkeyStumble();
    game.slowTimer = 0.9;
    game.shakeTimer = 0.35;
    hud.addPopup('OUCH!', turkey.x + 40, GROUND_Y - 210, '#ff8a70');
    audio.hurt();
    if (game.lives <= 0) {
      endRun(false);
      return;
    }
  }

  for (const event of world.events) {
    if (event.type === 'stage') {
      const stage = STAGES[event.stage];
      const subs = [
        'Maplewood Farm — where the trouble started',
        'The Barnyard — faster now, and the farmer is madder',
        'THE KITCHEN — ovens, cleavers, and one way out!',
      ];
      hud.showBanner(stage.name, subs[event.stage]);
      audio.stageUp();
    } else if (event.type === 'near-miss') {
      game.closeCalls += 1;
      game.scoreFloat += 25;
      hud.addPopup('CLOSE! +25', turkey.x + 90, GROUND_Y - 230);
      audio.nearMiss();
    } else if (event.type === 'cleared') {
      game.scoreFloat += 10;
    }
  }

  farmer.update(dt, {
    worldSpeed: speed,
    turkeyHidden: game.hiddenNow,
    pressure: Math.min(1, world.distanceM / ESCAPE_DISTANCE_M),
  });
  for (const event of farmer.events) {
    if (event === 'spotted') {
      hud.addPopup('SPOTTED!', turkey.x - farmer.gap + 10, GROUND_Y - 300, '#ff8a70');
      audio.spotted();
    } else if (event === 'lost') {
      hud.addPopup('HE LOST YOU!', turkey.x + 60, GROUND_Y - 240, '#9dc45e');
    } else if (event === 'lunged-missed') {
      game.closeCalls += 1;
      game.scoreFloat += 25;
      hud.addPopup('TOO SLOW! +25', turkey.x + 80, GROUND_Y - 250);
      audio.nearMiss();
    }
  }

  game.scoreFloat += speed * dt * 0.055;
  game.score = Math.floor(game.scoreFloat);

  if (farmer.hasCaught) {
    endRun(false);
    return;
  }
  if (world.distanceM >= ESCAPE_DISTANCE_M) {
    endRun(true);
    return;
  }
  hud.update(dt);
}

function update(dt) {
  handlePresses();
  if (game.paused) return;
  if (game.phase === 'play') {
    updatePlay(dt);
  } else if (game.phase === 'title') {
    // Attract mode: the world drifts by and the turkey trots in place.
    game.world.update(dt, 130);
    game.turkey.update(dt, false);
    hud.update(dt);
  } else if (game.phase === 'end') {
    game.turkey.update(dt, false);
    hud.update(dt);
  }
}

function draw() {
  const world = game.world;
  const turkey = game.turkey;

  ctx.save();
  if (game.shakeTimer > 0) {
    ctx.translate((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 9);
  }

  drawBackground(ctx, world, W, H, GROUND_Y);

  // World entities behind the actors.
  for (const e of world.entities) {
    const sx = e.x - world.cameraX;
    if (sx + e.w < -80 || sx > W + 80) continue;
    drawEntity(ctx, e, sx, GROUND_Y);
  }

  game.farmer.draw(ctx, turkey.x, GROUND_Y);
  turkey.draw(ctx);

  // The front of a hiding place covers a tucked-in turkey.
  if (game.hiddenNow || (game.phase === 'play' && turkey.ducking)) {
    for (const e of world.entities) {
      if (e.mode !== 'hide') continue;
      const sx = e.x - world.cameraX;
      const tb = turkey.bounds();
      if (tb.x + tb.w > sx + 10 && tb.x < sx + e.w - 10) {
        drawHideFront(ctx, e, sx, GROUND_Y);
      }
    }
  }

  ctx.restore();

  if (game.phase === 'title') {
    drawTitle(ctx, W, H);
  } else {
    drawHud(ctx, W, {
      score: game.score,
      distanceM: world.distanceM,
      lives: game.lives,
      stageName: STAGES[world.stage].name,
      farmerGap: game.farmer.gap,
    });
    hud.drawPopups(ctx);
    hud.drawBanner(ctx, W);
    if (game.phase === 'end' && game.result) drawEnd(ctx, W, H, game.result);
    if (game.paused) drawPaused(ctx, W, H);
  }
}

// --- Boot -----------------------------------------------------------------

const staging = readStaging();
resetRun(staging ? staging.seed : 20261126);
if (staging) {
  applyStaging(game, staging, GROUND_Y, hud);
} else {
  game.farmer.gap = 300; // attract mode: keep the chase on screen
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  if (!staging) update(dt);
  draw();
  window.__ttReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small handle for automated play-testing.
window.__tt = { game, TURKEY_X, GROUND_Y };
