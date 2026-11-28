// staging.js — deterministic poses for the screenshots.
// With ?shot=title|farm|kitchen|end&seed=N the game sets up one frozen
// scene and renders it through the exact same draw path as live play;
// only the arrangement of the actors is posed. Without the parameter
// this module does nothing at all.

export function readStaging() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  return { shot, seed: Number(params.get('seed') || 7) };
}

// Pose the actors for one staged scene. `game` is the live game state
// (turkey, farmer, world and the score fields), arranged in place.
export function applyStaging(game, staging, groundY, hud) {
  const { turkey, farmer, world } = game;
  world.reset();
  farmer.reset();
  turkey.reset(groundY);

  if (staging.shot === 'title') {
    game.phase = 'title';
    world.cameraX = 900;
    world.update(0, 0);
    farmer.gap = 300;
    return;
  }

  if (staging.shot === 'farm') {
    game.phase = 'play';
    world.cameraX = 3050;
    world.distanceM = 305;
    world.stage = 0;
    world.entities = [
      { kind: 'haystack', mode: 'hide', x: 3050 + 60, w: 150, h: 96, passed: true },
      { kind: 'corn', mode: 'pickup', x: 3050 + 470, w: 34, h: 44, lift: 120, taken: false, passed: true },
      { kind: 'corn', mode: 'pickup', x: 3050 + 524, w: 34, h: 44, lift: 146, taken: false, passed: true },
      { kind: 'fence', mode: 'jump', x: 3050 + 330, w: 76, h: 66, scored: false, passed: false },
      { kind: 'pumpkin', mode: 'jump', x: 3050 + 830, w: 66, h: 50, scored: false, passed: false },
    ];
    turkey.y = 118; // mid-jump, clearing the fence
    turkey.vy = -160;
    farmer.gap = 252;
    farmer.state = 'telegraph';
    game.score = 1250;
    game.lives = 3;
    game.corn = 4;
    return;
  }

  if (staging.shot === 'kitchen') {
    game.phase = 'play';
    world.cameraX = 15200;
    world.distanceM = 1520;
    world.stage = 2;
    world.entities = [
      { kind: 'sacks', mode: 'hide', x: 15200 + 40, w: 150, h: 96, passed: true },
      { kind: 'oven', mode: 'jump', x: 15200 + 560, w: 116, h: 106, scored: false, passed: false },
      { kind: 'cleaver', mode: 'duck', x: 15200 + 262, w: 92, h: 0, scored: false, passed: false },
      { kind: 'corn', mode: 'pickup', x: 15200 + 760, w: 34, h: 44, lift: 0, taken: false, passed: true },
    ];
    turkey.ducking = true; // tucked under the cleaver
    farmer.gap = 205;
    farmer.state = 'lunge';
    game.score = 8450;
    game.lives = 2;
    game.corn = 11;
    game.closeCalls = 3;
    hud.addPopup('CLOSE! +25', turkey.x + 130, groundY - 250, '#f5b93f');
    return;
  }

  if (staging.shot === 'end') {
    game.phase = 'end';
    game.score = 12480;
    game.result = { escaped: true, score: 12480, distanceM: 2000, corn: 17, closeCalls: 6 };
    world.cameraX = 20000;
    world.distanceM = 2000;
    world.stage = 2;
    farmer.gap = 380;
    return;
  }

  game.phase = 'title';
}
