// input.js — keyboard and mouse control for the turkey.
//   Jump:  Space / ArrowUp / W, or a quick click / tap
//   Duck:  ArrowDown / S, or press-and-hold the pointer
//   Start & restart: Enter, Space, or a click on the title / end screens
//   Pause: P
// The game reads plain state (held keys) plus an edge queue (fresh presses),
// so the simulation never depends on event timing inside a frame.

export function createInput(canvas) {
  const held = { jump: false, duck: false };
  const pressed = [];
  let pointerDownAt = 0;
  let pointerHeld = false;

  function press(action) {
    pressed.push(action);
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        held.jump = true;
        press('jump');
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 'KeyS':
        held.duck = true;
        press('duck');
        event.preventDefault();
        break;
      case 'Enter':
        press('confirm');
        break;
      case 'KeyP':
        press('pause');
        break;
    }
  });

  window.addEventListener('keyup', (event) => {
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        held.jump = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        held.duck = false;
        break;
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    pointerDownAt = performance.now();
    pointerHeld = true;
    press('jump');
    event.preventDefault();
  });

  window.addEventListener('pointerup', () => {
    pointerHeld = false;
  });

  return {
    held,
    // True while the pointer has been held long enough to count as ducking.
    pointerDucking() {
      return pointerHeld && performance.now() - pointerDownAt > 180;
    },
    // Drain the fresh-press queue; the game calls this once per frame.
    takePresses() {
      const out = pressed.slice();
      pressed.length = 0;
      return out;
    },
  };
}
