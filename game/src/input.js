// input.js — keyboard, mouse and touch, boiled down to four actions the game
// understands: jump, duck, dash and confirm (start / restart / click a button).
// Holding duck keeps the turkey low; jump and dash fire on the press, not the hold.
export function createInput(canvas) {
  const state = {
    jumpPressed: false, // set true on the frame the key/click goes down
    duckHeld: false,
    dashPressed: false,
    confirmPressed: false,
    pointerX: 0,
    pointerY: 0,
  };
  const held = new Set();

  function press(action) {
    if (action === 'jump') state.jumpPressed = true;
    if (action === 'dash') state.dashPressed = true;
    if (action === 'confirm') state.confirmPressed = true;
  }

  function keyToAction(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') return 'jump';
    if (code === 'ArrowDown' || code === 'KeyS') return 'duck';
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') return 'dash';
    if (code === 'Enter' || code === 'KeyR') return 'confirm';
    return null;
  }

  window.addEventListener('keydown', (event) => {
    const action = keyToAction(event.code);
    if (!action) return;
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    if (action === 'duck') {
      state.duckHeld = true;
      held.add('duck');
      return;
    }
    if (!event.repeat) press(action);
  });

  window.addEventListener('keyup', (event) => {
    if (keyToAction(event.code) === 'duck') {
      held.delete('duck');
      state.duckHeld = held.has('duck');
    }
  });

  function pointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    state.pointerX = (event.clientX - rect.left) * (canvas.width / rect.width);
    state.pointerY = (event.clientY - rect.top) * (canvas.height / rect.height);
    press('jump');
    press('confirm');
  }
  canvas.addEventListener('pointerdown', pointerDown);

  // The game reads the pressed flags once per frame, then clears them.
  function endFrame() {
    state.jumpPressed = false;
    state.dashPressed = false;
    state.confirmPressed = false;
  }

  return { state, endFrame };
}
