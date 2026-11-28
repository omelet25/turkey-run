// farmer.js — the farmer who wants his Thanksgiving dinner back.
// He is a small state machine, not a homing missile:
//   chase  — runs behind the turkey, slowly gaining ground over time
//   lunge  — telegraphs with a "!" and dashes; a clean miss costs him ground
//   search — the turkey hid in the hay, so he stops, looks around ("?")
//            and loses ground while the turkey gets away
// The gap between farmer and turkey is the game's real tension meter.

const CATCH_GAP = 30;

export function createFarmer(rng) {
  return {
    gap: 380,
    state: 'chase',
    stateTimer: 0,
    lungeCooldown: 5.5,
    runPhase: 0,
    lookDirection: 1,
    events: [],

    reset() {
      this.gap = 380;
      this.state = 'chase';
      this.stateTimer = 0;
      this.lungeCooldown = 5.5;
      this.events = [];
    },

    // Called by the game when the turkey trips on something.
    onTurkeyStumble() {
      if (this.state === 'chase') this.lungeCooldown = Math.min(this.lungeCooldown, 1.2);
    },

    update(dt, info) {
      this.runPhase += dt * 10;
      this.events = [];
      const { worldSpeed, turkeyHidden, pressure } = info;
      let farmerSpeed = worldSpeed;

      if (this.state === 'chase') {
        // He gains a little all the time; the longer the run, the harder.
        // If he ever falls far behind he finds a second wind, so the
        // chase stays on screen where it belongs.
        farmerSpeed = worldSpeed * (0.992 + pressure * 0.03);
        if (this.gap > 620) farmerSpeed = worldSpeed * 1.04;
        this.lungeCooldown -= dt;
        if (turkeyHidden) {
          this.state = 'search';
          this.stateTimer = 1.6;
          this.events.push('lost');
        } else if (this.lungeCooldown <= 0 && this.gap < 560) {
          this.state = 'telegraph';
          this.stateTimer = 0.55;
          this.events.push('spotted');
        }
      } else if (this.state === 'telegraph') {
        farmerSpeed = worldSpeed * 0.6;
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = 'lunge';
          this.stateTimer = 0.62;
        }
      } else if (this.state === 'lunge') {
        farmerSpeed = worldSpeed * 1.62;
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = 'chase';
          this.lungeCooldown = rng.range(4.5, 8);
          if (this.gap > 130) this.events.push('lunged-missed');
        }
      } else if (this.state === 'search') {
        farmerSpeed = worldSpeed * 0.5;
        this.stateTimer -= dt;
        this.lookDirection = Math.sin(this.stateTimer * 9) > 0 ? 1 : -1;
        if (this.stateTimer <= 0) {
          this.state = 'chase';
          this.lungeCooldown = rng.range(3.5, 6);
        }
      }

      this.gap += (worldSpeed - farmerSpeed) * dt;
      if (this.gap > 900) this.gap = 900;
      if (this.gap < CATCH_GAP) this.gap = CATCH_GAP;
    },

    get hasCaught() {
      return this.gap <= CATCH_GAP + 0.5;
    },

    draw(ctx, turkeyX, groundY) {
      const x = turkeyX - this.gap;
      const y = groundY;
      const running = this.state === 'chase' || this.state === 'lunge';
      const bob = running ? Math.abs(Math.sin(this.runPhase)) * 6 : 0;
      const lean = this.state === 'lunge' ? 0.22 : this.state === 'telegraph' ? -0.08 : 0.06;

      ctx.save();
      ctx.translate(x, y - bob);
      ctx.rotate(lean * 0.4);

      // Legs in boots.
      ctx.strokeStyle = '#4a3220';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      const swing = running ? Math.sin(this.runPhase) * 22 : 6;
      ctx.beginPath();
      ctx.moveTo(-8, -52);
      ctx.lineTo(-8 + swing, 0);
      ctx.moveTo(14, -52);
      ctx.lineTo(14 - swing, 0);
      ctx.stroke();

      // Overalls.
      ctx.fillStyle = '#3d5a80';
      ctx.beginPath();
      ctx.moveTo(-24, -108);
      ctx.lineTo(28, -108);
      ctx.lineTo(32, -46);
      ctx.lineTo(-28, -46);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#52779f';
      ctx.fillRect(-24, -108, 52, 14);

      // Plaid shirt torso and pumping arms.
      ctx.fillStyle = '#b0402f';
      ctx.fillRect(-27, -142, 58, 38);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 3;
      for (let i = -20; i < 28; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, -142);
        ctx.lineTo(i, -104);
        ctx.stroke();
      }
      ctx.strokeStyle = '#b0402f';
      ctx.lineWidth = 12;
      const pump = running ? Math.sin(this.runPhase) * 14 : 4;
      ctx.beginPath();
      ctx.moveTo(-24, -132);
      ctx.lineTo(-38, -104 + pump);
      ctx.moveTo(28, -132);
      ctx.lineTo(44, -104 - pump);
      ctx.stroke();

      // Head with a straw hat and a very determined face.
      ctx.fillStyle = '#e8b08a';
      ctx.beginPath();
      ctx.ellipse(2, -160, 19, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(2, -176, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-12, -196, 28, 16);
      ctx.fillStyle = '#241407';
      const eyeShift = this.state === 'search' ? this.lookDirection * 4 : 3;
      ctx.beginPath();
      ctx.ellipse(-3 + eyeShift, -162, 2.6, 3.4, 0, 0, Math.PI * 2);
      ctx.ellipse(10 + eyeShift, -162, 2.6, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a4a26';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (this.state === 'search') {
        ctx.ellipse(4, -148, 5, 6, 0, 0, Math.PI * 2);
      } else {
        ctx.moveTo(-4, -146);
        ctx.lineTo(12, -146);
      }
      ctx.stroke();

      ctx.restore();

      // State marks float above his hat.
      if (this.state === 'telegraph' || this.state === 'lunge') {
        drawMark(ctx, x + 4, y - 268 - bob, '!', '#c63b26');
      } else if (this.state === 'search') {
        drawMark(ctx, x + 4, y - 268, '?', '#3d5a80');
      }
    },
  };
}

function drawMark(ctx, x, y, mark, color) {
  ctx.fillStyle = '#fff3d6';
  ctx.strokeStyle = '#3a2110';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(x, y, 24, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 20);
  ctx.lineTo(x + 4, y + 40);
  ctx.lineTo(x + 12, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.font = "bold 36px Georgia, 'Times New Roman', serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(mark, x, y + 2);
}
