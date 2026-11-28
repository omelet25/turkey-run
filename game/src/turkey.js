// turkey.js — the player: a very determined turkey.
// Handles its own physics (run, jump, duck, stumble) and draws itself
// with a fanned tail, a bobbing head and fast little legs.

const GRAVITY = 2500;
const JUMP_VELOCITY = -980;

export function createTurkey(x) {
  return {
    x,
    groundY: 0,
    y: 0, // height above the ground (0 = standing on it)
    vy: 0,
    ducking: false,
    runPhase: 0,
    hurtTimer: 0,
    blinkTimer: 0,

    reset(groundY) {
      this.groundY = groundY;
      this.y = 0;
      this.vy = 0;
      this.ducking = false;
      this.hurtTimer = 0;
      this.blinkTimer = 0;
    },

    get airborne() {
      return this.y > 0;
    },

    // The turkey's collision box in world coordinates.
    bounds() {
      const h = this.ducking && !this.airborne ? 54 : 88;
      return {
        x: this.x - 38,
        y: this.groundY - this.y - h,
        w: 84,
        h,
      };
    },

    jump(audio) {
      if (!this.airborne && !this.ducking) {
        this.vy = JUMP_VELOCITY;
        this.y = 1;
        if (audio) audio.jump();
        return true;
      }
      return false;
    },

    stumble() {
      this.hurtTimer = 1.1;
      this.blinkTimer = 1.1;
    },

    get invincible() {
      return this.blinkTimer > 0;
    },

    update(dt, wantDuck) {
      this.runPhase += dt * (this.airborne ? 4 : 11);
      if (this.hurtTimer > 0) this.hurtTimer -= dt;
      if (this.blinkTimer > 0) this.blinkTimer -= dt;
      this.ducking = wantDuck && !this.airborne;
      if (this.airborne || this.vy !== 0) {
        this.vy += GRAVITY * dt;
        this.y -= this.vy * dt;
        if (this.y <= 0) {
          this.y = 0;
          this.vy = 0;
        }
      }
    },

    draw(ctx) {
      if (this.invincible && Math.floor(this.blinkTimer * 14) % 2 === 0) {
        ctx.globalAlpha = 0.35;
      }
      const ground = this.groundY;
      const bob = this.airborne ? 0 : Math.sin(this.runPhase * 2) * 3;
      const baseY = ground - this.y + bob;
      const duck = this.ducking && !this.airborne;

      ctx.save();
      ctx.translate(this.x, baseY);

      // Legs: two drumsticks scissoring as it runs.
      ctx.strokeStyle = '#e8a13c';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      const legSwing = this.airborne ? 10 : Math.sin(this.runPhase * 2) * 16;
      if (!duck) {
        ctx.beginPath();
        ctx.moveTo(-6, -34);
        ctx.lineTo(-6 + legSwing, 0);
        ctx.moveTo(16, -34);
        ctx.lineTo(16 - legSwing, 0);
        ctx.stroke();
      }

      // Tail fan: five feathers fanned behind the body.
      const fanSpread = duck ? 0.5 : 1;
      const featherColors = ['#a34d24', '#c96a2e', '#8a3d1e', '#d9823f', '#b85a28'];
      for (let i = 0; i < 5; i++) {
        const angle = (-0.95 + i * 0.34) * fanSpread - 0.25;
        ctx.save();
        ctx.translate(-30, duck ? -34 : -52);
        ctx.rotate(angle);
        ctx.fillStyle = featherColors[i];
        ctx.beginPath();
        ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,220,150,0.5)';
        ctx.beginPath();
        ctx.ellipse(0, -38, 5.5, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Body.
      const bodyY = duck ? -30 : -52;
      const bodyRx = duck ? 52 : 46;
      const bodyRy = duck ? 26 : 36;
      ctx.fillStyle = '#8a4a22';
      ctx.beginPath();
      ctx.ellipse(0, bodyY, bodyRx, bodyRy, duck ? -0.06 : 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a35c2a';
      ctx.beginPath();
      ctx.ellipse(6, bodyY + 4, bodyRx * 0.68, bodyRy * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wing, flapping while airborne.
      const wingFlap = this.airborne ? Math.sin(this.runPhase * 3) * 0.5 : Math.sin(this.runPhase * 2) * 0.12;
      ctx.save();
      ctx.translate(-2, bodyY + 2);
      ctx.rotate(wingFlap);
      ctx.fillStyle = '#6f3a1a';
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 13, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Neck and head, stretched forward while ducking.
      const headX = duck ? 52 : 38;
      const headY = duck ? -44 : -88;
      ctx.strokeStyle = '#7d7f8c';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(24, bodyY - 8);
      ctx.quadraticCurveTo(headX - 6, (bodyY + headY) / 2, headX, headY + 8);
      ctx.stroke();
      ctx.fillStyle = '#8f929e';
      ctx.beginPath();
      ctx.ellipse(headX, headY, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Beak and wattle.
      ctx.fillStyle = '#f5b93f';
      ctx.beginPath();
      ctx.moveTo(headX + 12, headY - 3);
      ctx.lineTo(headX + 32, headY + 2);
      ctx.lineTo(headX + 12, headY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c63b26';
      ctx.beginPath();
      ctx.ellipse(headX + 8, headY + 12, 6, 10, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Eye: wide and worried, glancing back at the farmer.
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(headX - 3, headY - 4, 7.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241407';
      ctx.beginPath();
      ctx.ellipse(headX - 5.5, headY - 4, 3.6, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      ctx.globalAlpha = 1;
    },
  };
}
