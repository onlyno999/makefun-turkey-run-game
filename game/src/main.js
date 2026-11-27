// main.js — boots the game: canvas, input, audio, the state machine, and the
// requestAnimationFrame loop. A ?shot= query freezes a deterministic scene
// for screenshots; without one the game opens on its title screen.
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createGame } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const input = createInput(canvas);
const audio = createAudio();
const api = createGame(canvas, input, audio);

const params = new URLSearchParams(window.location.search);
const isShot = applyShot(api, params);

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!isShot) api.frame(dt);
  else {
    // A screenshot scene: render one frozen frame, still answering input so a
    // person opening the same URL can play from it.
    api.frame(0);
  }
  requestAnimationFrame(loop);
}

// Mute toggle, and R restarts from an end screen (the input module also
// treats R as confirm).
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM') {
    const muted = audio.toggleMute();
    document.getElementById('status').textContent = muted ? 'Sound off' : 'Sound on';
  }
});

requestAnimationFrame(loop);
