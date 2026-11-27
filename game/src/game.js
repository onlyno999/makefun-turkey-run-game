// game.js — the state machine and the update loop: title, playing, caught and
// escaped. Physics, collisions, the farmer's chase, scoring and lives live
// here; drawing lives in art.js, spawning in world.js.
import { CONFIG } from './config.js';
import { createWorld, stageFor, speedFor, updateWorld, turkeyBox, obstacleBox, boxesHit } from './world.js';
import { drawBackground, drawTurkey, drawFarmer, drawObstacle, drawPickup, drawHud, drawTitle, drawEnd } from './art.js';

export function createGame(canvas, input, audio) {
  const ctx = canvas.getContext('2d');
  canvas.width = CONFIG.width;
  canvas.height = CONFIG.height;

  let best = 0;
  try {
    best = Number(window.localStorage.getItem('turkey-trot-best') || 0);
  } catch {
    best = 0;
  }

  const game = {
    state: 'title', // title | playing | caught | escaped
    time: 0,
    runPhase: 0,
    score: 0,
    scoreFloat: 0, // distance score accrues in fractions, then floors into score
    scoreBonus: 0, // pickups, clears and stumbles adjust this, not the float
    lives: CONFIG.lives,
    turkey: { x: CONFIG.turkeyX, y: CONFIG.groundY, vy: 0, onGround: true, ducking: false, dashing: 0, dashCooldown: 0 },
    farmerGap: CONFIG.farmerStartGap,
    world: createWorld(1),
    flash: 0, // red flash timer after a stumble
    banner: null, // stage banner {text, t}
    seed: 1,
  };

  function startRun(seed) {
    game.seed = seed ?? Math.floor(Math.random() * 1e9);
    game.world = createWorld(game.seed);
    game.state = 'playing';
    game.time = 0;
    game.runPhase = 0;
    game.score = 0;
    game.scoreFloat = 0;
    game.scoreBonus = 0;
    game.lives = CONFIG.lives;
    game.turkey = { x: CONFIG.turkeyX, y: CONFIG.groundY, vy: 0, onGround: true, ducking: false, dashing: 0, dashCooldown: 0 };
    game.farmerGap = CONFIG.farmerStartGap;
    game.flash = 0;
    game.banner = { text: CONFIG.stages[0].name, t: 2.2 };
    audio.unlock();
    audio.gobble();
  }

  function endRun(kind) {
    game.state = kind;
    if (game.score > best) {
      best = game.score;
      try {
        window.localStorage.setItem('turkey-trot-best', String(best));
      } catch {
        // Private mode: the best score just does not persist.
      }
    }
    if (kind === 'caught') audio.caught();
    else audio.escaped();
  }

  function stumble() {
    game.lives -= 1;
    game.scoreBonus = Math.max(-Math.floor(game.scoreFloat), game.scoreBonus - CONFIG.stumbleScoreLoss);
    game.farmerGap = Math.max(CONFIG.farmerCatchGap, game.farmerGap - CONFIG.farmerGainOnStumble);
    game.flash = 0.35;
    audio.stumble();
    if (game.lives <= 0) endRun('caught');
  }

  function update(dt) {
    game.time += dt;
    if (game.flash > 0) game.flash -= dt;
    if (game.banner) {
      game.banner.t -= dt;
      if (game.banner.t <= 0) game.banner = null;
    }

    if (game.state === 'title') {
      game.runPhase += dt;
      if (input.state.confirmPressed || input.state.jumpPressed) startRun();
      return;
    }
    if (game.state === 'caught' || game.state === 'escaped') {
      if (input.state.confirmPressed || input.state.jumpPressed) startRun();
      return;
    }

    // --- playing ---
    const t = game.turkey;
    const stage = stageFor(game.world.distance);
    const speed = speedFor(game.world.distance);
    game.runPhase += dt * (speed / 340);

    // Ducking: hold to stay low, only on the ground.
    t.ducking = input.state.duckHeld && t.onGround;

    // Jump: on the ground, or a small hop while dashing.
    if (input.state.jumpPressed && t.onGround) {
      t.vy = CONFIG.jumpVelocity;
      t.onGround = false;
      t.ducking = false;
      audio.jump();
    }
    // Dash: a burst forward that pushes the farmer back.
    if (input.state.dashPressed && t.dashCooldown <= 0) {
      t.dashing = CONFIG.dashTime;
      t.dashCooldown = CONFIG.dashCooldown;
      game.farmerGap = Math.min(CONFIG.farmerMaxGap, game.farmerGap + 70);
      audio.dash();
    }
    if (t.dashCooldown > 0) t.dashCooldown -= dt;
    if (t.dashing > 0) t.dashing -= dt;

    // Gravity and landing.
    t.vy += CONFIG.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= CONFIG.groundY) {
      t.y = CONFIG.groundY;
      t.vy = 0;
      t.onGround = true;
    }

    // The world scrolls; the farmer drifts back while the run is clean.
    updateWorld(game.world, dt, speed);
    game.farmerGap = Math.min(CONFIG.farmerMaxGap, game.farmerGap + CONFIG.farmerDriftBack * dt);

    // Stage banner on entering a new stage.
    const newStage = stageFor(game.world.distance);
    if (newStage !== stage) game.banner = { text: CONFIG.stages[newStage].name, t: 2.2 };

    // Score ticks up with distance (fractions accrue, then floor in).
    game.scoreFloat += speed * dt * 0.08;
    game.score = Math.floor(game.scoreFloat) + game.scoreBonus;

    // Collisions.
    const box = turkeyBox(t);
    for (const ob of game.world.obstacles) {
      const obBox = obstacleBox(ob);
      if (obBox.active === false) continue;
      if (ob.kind === 'pot' && t.ducking) continue; // ducked under it
      if (boxesHit(box, obBox)) {
        if (!ob.passed) {
          ob.passed = true;
          stumble();
          // Knock the obstacle aside so it cannot hit twice.
          ob.x = -200;
        }
      } else if (ob.x + ob.w < t.x && !ob.passed) {
        ob.passed = true;
        game.scoreBonus += 2; // cleared cleanly
      }
    }
    for (const pk of game.world.pickups) {
      if (pk.taken) continue;
      const pb = { x: pk.x - 14, y: pk.y - 22, w: 28, h: 44 };
      if (boxesHit(box, pb)) {
        pk.taken = true;
        if (pk.kind === 'corn') {
          game.scoreBonus += CONFIG.cornScore;
          audio.pickup();
        } else {
          game.scoreBonus += CONFIG.featherScore;
          game.farmerGap = Math.min(CONFIG.farmerMaxGap, game.farmerGap + 30);
          audio.feather();
        }
      }
    }

    // The farmer catches the turkey if the gap closes.
    if (game.farmerGap <= CONFIG.farmerCatchGap) endRun('caught');
    // Freedom at 1000 metres.
    if (game.world.distance >= CONFIG.escapeDistance) endRun('escaped');
  }

  function render() {
    const stage = stageFor(game.state === 'playing' ? game.world.distance : game.state === 'title' ? 0 : game.world.distance);
    const scroll = game.world.scroll;
    drawBackground(ctx, stage, scroll, game.time);

    // Pickups and obstacles, behind the turkey.
    for (const pk of game.world.pickups) drawPickup(ctx, pk, game.time);
    for (const ob of game.world.obstacles) drawObstacle(ctx, ob);

    // The farmer, chasing from the left.
    const farmerX = game.turkey.x - game.farmerGap;
    drawFarmer(ctx, farmerX, CONFIG.groundY + 16, game.runPhase, game.farmerGap < 90);

    // The turkey.
    const t = game.turkey;
    drawTurkey(ctx, t.x, t.y + 16, t.ducking ? CONFIG.duckHeight : CONFIG.standHeight, game.runPhase, t.ducking, t.dashing > 0);

    if (game.state === 'playing') {
      drawHud(ctx, {
        score: game.score,
        distance: Math.floor(game.world.distance),
        lives: game.lives,
        stage: CONFIG.stages[stage].name,
        farmerGap: game.farmerGap,
        dashReady: t.dashCooldown <= 0,
        dashReadyFraction: t.dashCooldown <= 0 ? 1 : 1 - t.dashCooldown / CONFIG.dashCooldown,
      });
      if (game.banner) {
        ctx.fillStyle = `rgba(20,12,6,${Math.min(0.8, game.banner.t)})`;
        ctx.fillRect(0, 300, CONFIG.width, 64);
        ctx.fillStyle = '#ffe9a8';
        ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(game.banner.text, CONFIG.width / 2, 332);
      }
    }
    if (game.flash > 0) {
      ctx.fillStyle = `rgba(220,40,30,${game.flash * 0.7})`;
      ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    }
    if (game.state === 'title') drawTitle(ctx, best);
    if (game.state === 'caught') drawEnd(ctx, 'caught', game.score, game.world.distance, best);
    if (game.state === 'escaped') drawEnd(ctx, 'escaped', game.score, game.world.distance, best);
  }

  function frame(dt) {
    update(dt);
    render();
    input.endFrame();
  }

  return { game, frame, startRun, endRun };
}
