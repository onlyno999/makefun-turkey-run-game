// shots.js — deterministic scenes for the screenshots the entry hands in.
// ?shot=start shows the title, ?shot=play a mid-run farmyard scene,
// ?shot=kitchen the kitchen stage with the oven and a falling knife,
// ?shot=caught the caught end screen. A seed replays the same layout, so the
// screenshots are real renders of the game's own code, taken in a browser.
import { CONFIG } from './config.js';
import { stageFor } from './world.js';

export function applyShot(gameApi, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || 1);
  const { game, startRun } = gameApi;

  if (shot === 'start') {
    game.state = 'title';
    game.world.scroll = 120;
    return true;
  }
  if (shot === 'play') {
    startRun(seed);
    // Run the world forward to a busy mid-farmyard moment, then freeze it.
    for (let i = 0; i < 240; i++) {
      game.time += 1 / 60;
      game.runPhase += (1 / 60) * 1.2;
      game.world.scroll += 340 / 60;
      game.world.distance = game.world.scroll / 48;
      game.world.nextSpawnAt -= (340 / 60) / 48;
      if (game.world.nextSpawnAt <= 0) {
        game.world.nextSpawnAt = 40;
        game.world.obstacles.push({ kind: 'fence', x: 700 + (i % 3) * 60, w: 60, h: 58, seed: i, fall: 1, passed: false });
        game.world.pickups.push({ kind: 'corn', x: 820 + (i % 2) * 40, y: CONFIG.groundY - 130, seed: i, taken: false });
      }
    }
    game.world.obstacles.push({ kind: 'fence', x: 700, w: 60, h: 58, seed: 2, fall: 1, passed: false });
    game.world.obstacles.push({ kind: 'hay', x: 980, w: 84, h: 52, seed: 7, fall: 1, passed: false });
    game.world.pickups.push({ kind: 'corn', x: 560, y: CONFIG.groundY - 130, seed: 3, taken: false });
    game.score = 128;
    game.scoreBonus = 128;
    game.turkey.y = CONFIG.groundY - 80; // caught mid-jump over the fence
    game.turkey.vy = -300;
    game.turkey.onGround = false;
    return true;
  }
  if (shot === 'kitchen') {
    startRun(seed);
    game.world.distance = 720;
    game.world.scroll = 720 * 48;
    game.score = 486;
    game.scoreBonus = 486; // the frozen frame recomputes score from this
    game.lives = 2;
    game.farmerGap = 120;
    game.world.obstacles.push({ kind: 'oven', x: 900, w: 130, h: 150, seed: 5, fall: 1, passed: false });
    game.world.obstacles.push({ kind: 'knife', x: 640, w: 30, h: 0, seed: 9, fall: 0.45, passed: false });
    game.world.obstacles.push({ kind: 'pot', x: 420, w: 80, h: 0, seed: 4, fall: 1, passed: false });
    game.world.pickups.push({ kind: 'feather', x: 760, y: CONFIG.groundY - 190, seed: 11, taken: false });
    game.banner = { text: CONFIG.stages[2].name, t: 2.2 };
    return true;
  }
  if (shot === 'caught') {
    startRun(seed);
    game.world.distance = 342;
    game.score = 214;
    game.lives = 0;
    game.farmerGap = CONFIG.farmerCatchGap + 2;
    game.state = 'caught';
    return true;
  }
  return false;
}

export function stageNameFor(distance) {
  return CONFIG.stages[stageFor(distance)].name;
}
