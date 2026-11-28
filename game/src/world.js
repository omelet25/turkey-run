// world.js — the scrolling world: three stages (farm, barnyard, kitchen),
// their obstacles, corn pickups and the hay the turkey can hide in.
// The course is generated from a seeded RNG, so a run and its staged
// screenshots can share the same layout.

import { PALETTE, ellipse, leaf, roundRect } from './art.js';

export const PX_PER_METER = 10;
export const ESCAPE_DISTANCE_M = 2000;

export const STAGES = [
  { name: 'MAPLEWOOD FARM', untilM: 550 },
  { name: 'THE BARNYARD', untilM: 1250 },
  { name: 'THE KITCHEN!', untilM: Infinity },
];

const OBSTACLE_KINDS = [
  // mode 'jump': be airborne over it. mode 'duck': be ducking under it.
  { kind: 'fence', mode: 'jump', stages: [0, 1], w: 76, h: 66 },
  { kind: 'haybale', mode: 'jump', stages: [0], w: 88, h: 60 },
  { kind: 'pumpkin', mode: 'jump', stages: [0, 1], w: 66, h: 50 },
  { kind: 'crate', mode: 'jump', stages: [1], w: 74, h: 74 },
  { kind: 'branch', mode: 'duck', stages: [0, 1], w: 96, h: 0 },
  { kind: 'oven', mode: 'jump', stages: [2], w: 116, h: 106 },
  { kind: 'stool', mode: 'jump', stages: [2], w: 62, h: 58 },
  { kind: 'cleaver', mode: 'duck', stages: [2], w: 92, h: 0 },
];

const HIDE_KINDS = [
  { kind: 'haystack', stages: [0], w: 150 },
  { kind: 'bush', stages: [1], w: 150 },
  { kind: 'sacks', stages: [2], w: 150 },
];

export function stageIndexAt(distanceM) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distanceM < STAGES[i].untilM) return i;
  }
  return STAGES.length - 1;
}

export function createWorld(rng) {
  return {
    cameraX: 0,
    distanceM: 0,
    stage: 0,
    entities: [],
    nextSpawnX: 1500,
    events: [],

    reset() {
      this.cameraX = 0;
      this.distanceM = 0;
      this.stage = 0;
      this.entities = [];
      this.nextSpawnX = 1500;
      this.events = [];
    },

    update(dt, speed) {
      this.events = [];
      this.cameraX += speed * dt;
      this.distanceM = this.cameraX / PX_PER_METER;
      const newStage = stageIndexAt(this.distanceM);
      if (newStage !== this.stage) {
        this.stage = newStage;
        this.events.push({ type: 'stage', stage: newStage });
      }

      // Spawn ahead of the camera.
      while (this.nextSpawnX < this.cameraX + 2400) {
        this.spawnAt(this.nextSpawnX);
        const gap = 430 + rng.range(0, 320) + speed * 0.22;
        this.nextSpawnX += gap;
      }
      // Cull what scrolled off.
      this.entities = this.entities.filter((e) => e.x + e.w > this.cameraX - 200);
    },

    spawnAt(x) {
      const stage = stageIndexAt(x / PX_PER_METER);
      const roll = rng.next();
      if (roll < 0.16) {
        const hide = HIDE_KINDS.filter((h) => h.stages.includes(stage));
        if (hide.length) {
          const h = rng.pick(hide);
          this.entities.push({ kind: h.kind, mode: 'hide', x, w: h.w, h: 96, passed: true });
          return;
        }
      }
      if (roll < 0.3) {
        // A little arc of corn to grab.
        const baseY = rng.chance(0.5) ? 0 : 120;
        for (let i = 0; i < 3; i++) {
          this.entities.push({
            kind: 'corn', mode: 'pickup', x: x + i * 54, w: 34, h: 44,
            lift: baseY + (i === 1 ? 26 : 0), taken: false, passed: true,
          });
        }
        return;
      }
      const options = OBSTACLE_KINDS.filter((o) => o.stages.includes(stage));
      const o = rng.pick(options);
      this.entities.push({ kind: o.kind, mode: o.mode, x, w: o.w, h: o.h, scored: false, passed: false });
    },

    // Screen-space rect for an entity, given the ground line.
    rectOf(e, groundY) {
      const sx = e.x - this.cameraX;
      if (e.mode === 'duck') {
        // Hanging hazard: its danger band reaches down to groundY - 74.
        return { x: sx, y: 0, w: e.w, h: groundY - 74, sx };
      }
      if (e.mode === 'pickup') {
        return { x: sx, y: groundY - 58 - (e.lift || 0), w: e.w, h: e.h, sx };
      }
      return { x: sx, y: groundY - e.h, w: e.w, h: e.h, sx };
    },

    // Test the turkey against everything near it.
    checkTurkey(turkey, groundY) {
      const tb = turkey.bounds();
      tb.x += this.cameraX; // to world coordinates for a stable test
      let hit = null;
      let corn = 0;
      let hidden = false;
      for (const e of this.entities) {
        const wx = e.x;
        if (wx + e.w < tb.x - 40 || wx > tb.x + tb.w + 200) {
          if (!e.passed && wx + e.w < tb.x - 40) {
            e.passed = true;
            if (e.mode === 'jump' || e.mode === 'duck') {
              this.events.push({ type: 'cleared', entity: e });
            }
          }
          continue;
        }
        if (e.mode === 'hide') {
          if (turkey.ducking && !turkey.airborne && tb.x + tb.w > wx + 18 && tb.x < wx + e.w - 18) {
            hidden = true;
          }
          continue;
        }
        if (e.mode === 'pickup') {
          if (!e.taken && overlap(tb, { x: wx, y: groundY - 58 - (e.lift || 0), w: e.w, h: e.h })) {
            e.taken = true;
            corn++;
          }
          continue;
        }
        // Obstacles.
        const rect = e.mode === 'duck'
          ? { x: wx, y: 0, w: e.w, h: groundY - 74 }
          : { x: wx, y: groundY - e.h, w: e.w, h: e.h };
        if (!turkey.invincible && overlap(tb, shrink(rect, 8))) {
          hit = e;
        } else if (!e.scored && wx + e.w < tb.x && (e.mode === 'jump' || e.mode === 'duck')) {
          e.scored = true;
          // Cleared it closely? The turkey's box passed within a whisker.
          const close = e.mode === 'jump' ? turkey.y < e.h + 46 : true;
          if (close) this.events.push({ type: 'near-miss', entity: e });
        }
      }
      return { hit, corn, hidden };
    },
  };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function shrink(r, by) {
  return { x: r.x + by, y: r.y + by, w: r.w - by * 2, h: r.h - by * 2 };
}
