// world.js — what the turkey runs into: obstacles, corn and feathers, and the
// stages they belong to. Spawning is distance-based, so the run is the same at
// any frame rate, and a seeded RNG replays the same farm for screenshots.
import { CONFIG } from './config.js';
import { makeRng, pick, range } from './random.js';

// Obstacle shapes: kind, width, and whether the turkey jumps it or ducks it.
const GROUND_KINDS = [
  { kind: 'fence', w: 60, h: 58 },
  { kind: 'hay', w: 84, h: 52 },
  { kind: 'pumpkin', w: 64, h: 50 },
];
const KITCHEN_KINDS = [
  { kind: 'fence', w: 60, h: 58 },
  { kind: 'oven', w: 130, h: 150 },
  { kind: 'pot', w: 80, h: 0 }, // hangs from the ceiling: duck under it
  { kind: 'knife', w: 30, h: 0 }, // falls from above, telegraphed
];

export function createWorld(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    obstacles: [], // {kind,x,w,h,passed,seed,fall}
    pickups: [], // {kind,x,y,seed,taken}
    knives: [], // falling knives in flight: {x, t, landed}
    nextSpawnAt: 40, // metres of travel until the next spawn
    distance: 0, // metres travelled
    scroll: 0, // pixels of background scrolled
  };
}

export function stageFor(distance) {
  const stages = CONFIG.stages;
  for (let i = 0; i < stages.length; i++) {
    if (distance < stages[i].to) return i;
  }
  return stages.length - 1;
}

export function speedFor(distance) {
  return CONFIG.stages[stageFor(distance)].speed;
}

// Advance the world by dt seconds at the current run speed. Returns events
// the game loop reacts to: obstacles that scrolled off, knives that landed.
export function updateWorld(world, dt, speed) {
  const movedPx = speed * dt;
  world.scroll += movedPx;
  // Distance in metres: 1 metre = 48 pixels of travel.
  world.distance = world.scroll / 48;

  world.nextSpawnAt -= movedPx / 48;
  if (world.nextSpawnAt <= 0) {
    spawn(world);
    world.nextSpawnAt = range(world.rng, CONFIG.spawnGapMin, CONFIG.spawnGapMax);
  }

  const events = [];
  const groundY = CONFIG.groundY;
  for (const ob of world.obstacles) {
    ob.x -= movedPx;
    if (ob.kind === 'knife' && ob.fall < 1) {
      ob.fall = Math.min(1, ob.fall + dt / CONFIG.knifeWarnTime);
      if (ob.fall >= 1) events.push({ type: 'knife-landed', x: ob.x });
    }
  }
  world.obstacles = world.obstacles.filter((ob) => ob.x + ob.w > -80);
  for (const pk of world.pickups) pk.x -= movedPx;
  world.pickups = world.pickups.filter((pk) => pk.x > -40 && !pk.taken);
  return events;
}

function spawn(world) {
  const stage = stageFor(world.distance);
  const kinds = stage === 2 ? KITCHEN_KINDS : GROUND_KINDS;
  const shape = pick(world.rng, kinds);
  const x = CONFIG.width + 40;
  if (shape.kind === 'knife') {
    world.obstacles.push({ kind: 'knife', x, w: 30, h: 0, seed: world.rng(), fall: 0, passed: false });
    return;
  }
  world.obstacles.push({ kind: shape.kind, x, w: shape.w, h: shape.h, seed: world.rng(), fall: 1, passed: false });
  // Corn often trails an obstacle; a golden feather is rare.
  const roll = world.rng();
  if (roll < 0.45) {
    const y = shape.kind === 'pot' ? CONFIG.groundY - 60 : CONFIG.groundY - 130;
    world.pickups.push({ kind: 'corn', x: x + 90, y, seed: world.rng(), taken: false });
  } else if (roll < 0.55) {
    world.pickups.push({ kind: 'feather', x: x + 130, y: CONFIG.groundY - 190, seed: world.rng(), taken: false });
  }
}

// Collision shapes. The turkey's box shrinks when it ducks; a pot only hits a
// standing turkey; a knife only hits while it is falling or just landed.
export function turkeyBox(turkey) {
  const h = turkey.ducking ? CONFIG.duckHeight : CONFIG.standHeight;
  return { x: turkey.x - 24, y: turkey.y - h, w: 52, h };
}

export function obstacleBox(ob) {
  const { groundY } = CONFIG;
  if (ob.kind === 'pot') return { x: ob.x, y: groundY - 100, w: ob.w, h: 40 };
  if (ob.kind === 'knife') return { x: ob.x, y: groundY - 60, w: ob.w, h: 60, active: ob.fall >= 1 };
  if (ob.kind === 'oven') return { x: ob.x + 8, y: groundY - 150, w: ob.w - 16, h: 150 };
  return { x: ob.x, y: groundY - ob.h, w: ob.w, h: ob.h };
}

export function boxesHit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
