// config.js — tuning constants for Turkey Trot: The Great Thanksgiving Escape.
// One clear job: every number the game balances on lives here, so tuning never
// means hunting through the update loop.
export const CONFIG = {
  // Canvas the game is drawn at (the page scales it to the window).
  width: 1280,
  height: 720,
  groundY: 600,

  // The run: escape at 1000 metres, through three stages that get harder.
  escapeDistance: 1000,
  stages: [
    { name: 'THE FARMYARD', from: 0, to: 300, speed: 340 },
    { name: 'THE BARN', from: 300, to: 650, speed: 400 },
    { name: 'THE KITCHEN', from: 650, to: 1000, speed: 460 },
  ],

  // The turkey.
  turkeyX: 230,
  gravity: 2600,
  jumpVelocity: -880,
  duckHeight: 52,
  standHeight: 86,
  dashSpeed: 900,
  dashTime: 0.22,
  dashCooldown: 1.6,

  // The farmer chasing from behind. He gains when the turkey stumbles.
  farmerStartGap: 210, // pixels behind the turkey at the start
  farmerCatchGap: 26, // gap at which he grabs the turkey
  farmerGainOnStumble: 58,
  farmerDriftBack: 26, // pixels per second he falls behind while you run clean
  farmerMaxGap: 300,

  // Lives and scoring.
  lives: 3,
  cornScore: 10,
  featherScore: 50,
  stumbleScoreLoss: 5,

  // Spawning (distances in metres of travel between spawns).
  spawnGapMin: 26,
  spawnGapMax: 52,
  knifeWarnTime: 0.9, // seconds a falling knife telegraphs before it lands
};
