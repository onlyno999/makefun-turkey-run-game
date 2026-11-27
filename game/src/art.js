// art.js — every picture in the game is drawn on the canvas: the turkey, the
// farmer, the farm and the kitchen. No image files, no copied art. Each draw
// function takes the canvas context and the thing to draw, nothing else.
import { CONFIG } from './config.js';

// ---- helpers ---------------------------------------------------------------
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---- backgrounds -----------------------------------------------------------
// Three stages, one scrolling world. `scroll` is the distance travelled in
// pixels; `stageIndex` picks the palette. Parallax: far layer moves slowest.
export function drawBackground(ctx, stageIndex, scroll, time) {
  const { width, height, groundY } = CONFIG;
  if (stageIndex === 2) {
    drawKitchen(ctx, scroll, time);
    return;
  }
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  if (stageIndex === 0) {
    sky.addColorStop(0, '#ffcf7d');
    sky.addColorStop(0.55, '#ffb35c');
    sky.addColorStop(1, '#ffe3a3');
  } else {
    sky.addColorStop(0, '#c98d4b');
    sky.addColorStop(0.6, '#a9713f');
    sky.addColorStop(1, '#e0a866');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, groundY + 4);

  // Sun and slow clouds.
  ellipse(ctx, 1060 - (scroll * 0.02) % 1400, 110, 52, 52, '#fff3c4');
  ellipse(ctx, 1060 - (scroll * 0.02) % 1400, 110, 66, 66, 'rgba(255,243,196,0.35)');
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 430 - scroll * 0.08) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 36;
    ctx.fillStyle = 'rgba(255,250,235,0.85)';
    ellipse(ctx, cx, cy, 62, 20, 'rgba(255,250,235,0.85)');
    ellipse(ctx, cx + 38, cy + 8, 44, 16, 'rgba(255,250,235,0.85)');
  }

  // Hills.
  ctx.fillStyle = stageIndex === 0 ? '#c98a4e' : '#7a5230';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= width; x += 40) {
    ctx.lineTo(x, groundY - 60 - Math.sin((x + scroll * 0.15) / 260) * 34);
  }
  ctx.lineTo(width, groundY);
  ctx.closePath();
  ctx.fill();

  if (stageIndex === 0) {
    // Red barn drifting past in the mid-ground.
    const bx = 900 - ((scroll * 0.3) % 1600);
    ctx.fillStyle = '#a33327';
    ctx.fillRect(bx, groundY - 190, 210, 190);
    ctx.fillStyle = '#7e241b';
    ctx.beginPath();
    ctx.moveTo(bx - 12, groundY - 190);
    ctx.lineTo(bx + 105, groundY - 268);
    ctx.lineTo(bx + 222, groundY - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(bx + 82, groundY - 96, 46, 96);
    ctx.fillStyle = '#5b1d16';
    ctx.fillRect(bx + 24, groundY - 150, 34, 34);
    ctx.fillRect(bx + 152, groundY - 150, 34, 34);
    // Fence posts.
    ctx.fillStyle = '#8a5a2b';
    for (let x = -((scroll * 0.5) % 90); x < width; x += 90) {
      ctx.fillRect(x, groundY - 44, 8, 44);
    }
    ctx.fillRect(0, groundY - 40, width, 6);
    ctx.fillRect(0, groundY - 22, width, 6);
  } else {
    // Inside the barn: timber walls and hay bales stacked at the back.
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(0, 0, width, groundY);
    ctx.fillStyle = '#7d5230';
    for (let x = -((scroll * 0.25) % 130); x < width; x += 130) {
      ctx.fillRect(x, 0, 14, groundY);
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(0, 150, width, 10);
    ctx.fillRect(0, 330, width, 10);
    for (let i = 0; i < 3; i++) {
      const hx = 980 - ((scroll * 0.4 + i * 520) % 1500);
      ellipse(ctx, hx, groundY - 26, 66, 30, '#d9a441');
      ellipse(ctx, hx, groundY - 26, 48, 20, '#e8bc5e');
    }
    // Light shafts from the barn door.
    ctx.fillStyle = 'rgba(255,230,160,0.14)';
    ctx.beginPath();
    ctx.moveTo(180, 0);
    ctx.lineTo(420, 0);
    ctx.lineTo(620, groundY);
    ctx.lineTo(300, groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Ground.
  ctx.fillStyle = stageIndex === 0 ? '#9c6b33' : '#5d3a1e';
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = stageIndex === 0 ? '#b3813f' : '#6e4a28';
  for (let x = -((scroll * 1) % 46); x < width; x += 46) {
    ctx.fillRect(x, groundY + 8, 26, 5);
    ctx.fillRect(x + 12, groundY + 52, 30, 5);
  }
  // Falling leaves in the farmyard, dust in the barn.
  ctx.fillStyle = stageIndex === 0 ? 'rgba(214,120,40,0.8)' : 'rgba(255,220,150,0.35)';
  for (let i = 0; i < 10; i++) {
    const lx = ((i * 173 + time * 40 - scroll) % 1400 + 1400) % 1400 - 60;
    const ly = 120 + ((i * 97 + time * 25) % 420);
    ellipse(ctx, lx, ly, 5, 3, stageIndex === 0 ? '#d67828' : 'rgba(255,220,150,0.5)');
  }
}

function drawKitchen(ctx, scroll, time) {
  const { width, height, groundY } = CONFIG;
  // Tiled wall.
  ctx.fillStyle = '#f2e3c6';
  ctx.fillRect(0, 0, width, groundY);
  ctx.strokeStyle = '#d9c39a';
  ctx.lineWidth = 2;
  for (let y = 0; y < groundY; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let x = -((scroll * 0.2) % 56); x < width; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, groundY);
    ctx.stroke();
  }
  // Window with evening sky.
  const wx = 880 - ((scroll * 0.25) % 1500);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(wx - 8, 82, 220, 180);
  ctx.fillStyle = '#ffb35c';
  ctx.fillRect(wx, 90, 204, 164);
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, wx + 150, 130, 24, 24, '#fff3c4');
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(wx + 98, 90, 8, 164);
  ctx.fillRect(wx, 168, 204, 8);
  // Hanging pots swaying gently.
  for (let i = 0; i < 3; i++) {
    const px = 520 + i * 190 - ((scroll * 0.3) % 60);
    const sway = Math.sin(time * 1.4 + i * 2) * 6;
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px + sway, 0);
    ctx.lineTo(px + sway, 96);
    ctx.stroke();
    ctx.fillStyle = '#2e2e36';
    ctx.beginPath();
    ctx.arc(px + sway, 130, 34, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(px + sway - 34, 128, 68, 8);
  }
  // Checkered floor.
  for (let x = 0; x < width; x += 64) {
    for (let y = groundY; y < height; y += 64) {
      const dark = ((x / 64 + y / 64) % 2 === 0);
      ctx.fillStyle = dark ? '#8a4b2a' : '#e8d3ac';
      ctx.fillRect(x - ((scroll) % 64), y, 64, 64);
    }
  }
}

// ---- the turkey ------------------------------------------------------------
export function drawTurkey(ctx, x, y, h, runPhase, ducking, dashing) {
  ctx.save();
  ctx.translate(x, y);
  const bob = ducking ? 0 : Math.sin(runPhase * 10) * 2;
  const legSwing = ducking ? 0 : Math.sin(runPhase * 10) * 7;
  // Tail fan.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate((i * 0.42) - Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, -34, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a86a35';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate((i * 0.42) - Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, -30, 5, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-6 + legSwing, 16);
  ctx.moveTo(6, 0);
  ctx.lineTo(6 - legSwing, 16);
  ctx.stroke();
  // Body.
  const bodyH = ducking ? h * 0.62 : h;
  ellipse(ctx, 0, -bodyH / 2 + bob, 30, bodyH / 2, dashing ? '#8a5a2b' : '#9c6b33');
  ellipse(ctx, -6, -bodyH / 2 + 8 + bob, 18, 12, '#b3813f');
  // Wing.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(-8, -bodyH / 2 + 2 + bob, 16, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#9c6b33';
  ctx.fillRect(14, -bodyH - 12 + bob, 12, 22);
  ellipse(ctx, 22, -bodyH - 16 + bob, 13, 12, '#d8c49a');
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(32, -bodyH - 18 + bob);
  ctx.lineTo(46, -bodyH - 13 + bob);
  ctx.lineTo(32, -bodyH - 9 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ellipse(ctx, 30, -bodyH - 6 + bob, 4, 7, '#d23b2e');
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 25, -bodyH - 19 + bob, 2.5, 2.5, '#1c1c1c');
  ctx.restore();
}

// ---- the farmer ------------------------------------------------------------
export function drawFarmer(ctx, x, y, runPhase, reaching) {
  ctx.save();
  ctx.translate(x, y);
  const swing = Math.sin(runPhase * 11) * 8;
  // Legs (overalls).
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();
  // Body: red shirt, blue overalls.
  roundRect(ctx, -22, -108, 44, 60, 10, '#b3322a');
  roundRect(ctx, -20, -64, 40, 26, 6, '#3a5a8c');
  // Reaching arms.
  ctx.strokeStyle = '#b3322a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -96);
  ctx.lineTo(reaching ? 46 : 34, reaching ? -84 : -70);
  ctx.moveTo(14, -88);
  ctx.lineTo(reaching ? 44 : 30, reaching ? -66 : -56);
  ctx.stroke();
  // Head, hat, moustache.
  ellipse(ctx, 0, -126, 15, 15, '#e8b98a');
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-19, -146, 38, 8);
  ctx.fillRect(-13, -166, 26, 22);
  ctx.fillStyle = '#3a2a12';
  ellipse(ctx, 4, -122, 9, 4, '#3a2a12');
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 6, -130, 2, 2, '#1c1c1c');
  ctx.restore();
}

// ---- obstacles, pickups ----------------------------------------------------
export function drawObstacle(ctx, ob) {
  const { groundY } = CONFIG;
  ctx.save();
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(ob.x, groundY - 58, 10, 58);
    ctx.fillRect(ob.x + ob.w - 10, groundY - 58, 10, 58);
    ctx.fillRect(ob.x - 6, groundY - 52, ob.w + 12, 8);
    ctx.fillRect(ob.x - 6, groundY - 30, ob.w + 12, 8);
  } else if (ob.kind === 'hay') {
    ellipse(ctx, ob.x + ob.w / 2, groundY - 26, ob.w / 2, 28, '#d9a441');
    ellipse(ctx, ob.x + ob.w / 2, groundY - 26, ob.w / 2 - 14, 18, '#e8bc5e');
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ob.x + 12, groundY - 40);
    ctx.lineTo(ob.x + ob.w - 12, groundY - 12);
    ctx.moveTo(ob.x + ob.w - 12, groundY - 40);
    ctx.lineTo(ob.x + 12, groundY - 12);
    ctx.stroke();
  } else if (ob.kind === 'pumpkin') {
    ellipse(ctx, ob.x + ob.w / 2, groundY - 24, ob.w / 2, 26, '#e8721c');
    ctx.strokeStyle = '#b85a12';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2 + i * 12, groundY - 24, 8, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a7a2e';
    ctx.fillRect(ob.x + ob.w / 2 - 3, groundY - 56, 6, 12);
  } else if (ob.kind === 'pot') {
    // A hanging pot, low enough that a running turkey's head clips it: duck
    // under it (a jumping turkey clears it too, but only just).
    const sway = Math.sin(ob.seed * 7) * 4;
    const px = ob.x + ob.w / 2 + sway;
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 470);
    ctx.stroke();
    ctx.fillStyle = '#2e2e36';
    ctx.beginPath();
    ctx.arc(px, 510, 40, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(px - 40, 506, 80, 10);
  } else if (ob.kind === 'oven') {
    // The oven door: jump the gap in front of it, never touch the glow.
    ctx.fillStyle = '#3d3d46';
    roundRect(ctx, ob.x, groundY - 150, ob.w, 150, 10, '#3d3d46');
    ctx.fillStyle = '#17171c';
    roundRect(ctx, ob.x + 14, groundY - 120, ob.w - 28, 100, 8, '#17171c');
    ctx.fillStyle = '#ff7a1a';
    ellipse(ctx, ob.x + ob.w / 2, groundY - 70, (ob.w - 40) / 2, 34, '#ff7a1a');
    ellipse(ctx, ob.x + ob.w / 2, groundY - 70, (ob.w - 40) / 4, 18, '#ffc21a');
  } else if (ob.kind === 'knife') {
    // A falling carving knife, telegraphed by its shadow first.
    const fall = ob.fall ?? 1; // 0 = just released, 1 = landed
    const ky = 120 + fall * (groundY - 190);
    ctx.save();
    ctx.translate(ob.x + ob.w / 2, ky);
    ctx.rotate(0.5);
    ctx.fillStyle = '#c9c9d4';
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(14, -10);
    ctx.lineTo(6, 34);
    ctx.lineTo(-6, 34);
    ctx.lineTo(-14, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-6, 34, 12, 22);
    ctx.restore();
    if (fall < 1) {
      // Warning shadow where it will land.
      ctx.fillStyle = 'rgba(210,40,30,0.35)';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, groundY + 6, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawPickup(ctx, pk, time) {
  const bobY = Math.sin(time * 4 + pk.seed * 5) * 5;
  if (pk.kind === 'corn') {
    ctx.save();
    ctx.translate(pk.x, pk.y + bobY);
    ctx.rotate(0.5);
    ellipse(ctx, 0, 0, 12, 22, '#f2c531');
    ctx.fillStyle = '#e8a33d';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * 7 - 1, -18, 2, 36);
    }
    ctx.fillStyle = '#4a7a2e';
    ctx.beginPath();
    ctx.moveTo(-8, 20);
    ctx.lineTo(0, 34);
    ctx.lineTo(8, 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Golden feather.
    ctx.save();
    ctx.translate(pk.x, pk.y + bobY);
    ctx.rotate(Math.sin(time * 2 + pk.seed) * 0.3);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 20, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9962e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.restore();
  }
}

// ---- HUD and screens -------------------------------------------------------
export function drawHud(ctx, hud) {
  // Top bar.
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 16, 14, 700, 54, 12, 'rgba(20,12,6,0.55)');
  text(ctx, `SCORE ${hud.score}`, 34, 42, 26, '#ffe9a8');
  text(ctx, `${hud.distance}m`, 300, 42, 26, '#ffffff');
  text(ctx, hud.stage, 460, 42, 20, '#ffb35c');
  // Hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 760 + i * 40;
    ctx.fillStyle = i < hud.lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 52);
    ctx.bezierCurveTo(hx - 14, 34, hx - 26, 48, hx, 62);
    ctx.bezierCurveTo(hx + 26, 48, hx + 14, 34, hx, 52);
    ctx.fill();
  }
  // Dash cooldown.
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 16, 78, 180, 16, 8, 'rgba(20,12,6,0.55)');
  ctx.fillStyle = hud.dashReady ? '#7fd35a' : '#ffb35c';
  const w = Math.max(8, 172 * hud.dashReadyFraction);
  roundRect(ctx, 20, 81, w, 10, 5, hud.dashReady ? '#7fd35a' : '#ffb35c');
  text(ctx, hud.dashReady ? 'DASH READY  [SHIFT]' : 'DASH...', 204, 86, 15, '#ffffff');
  // Danger: how close the farmer is.
  const danger = 1 - hud.farmerGap / CONFIG.farmerMaxGap;
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, CONFIG.width - 296, 14, 280, 54, 12, 'rgba(20,12,6,0.55)');
  text(ctx, 'FARMER', CONFIG.width - 278, 30, 14, '#ffb35c');
  ctx.fillStyle = danger > 0.7 ? '#e8452c' : '#ffd94a';
  roundRect(ctx, CONFIG.width - 278, 40, Math.max(8, 244 * danger), 12, 6, danger > 0.7 ? '#e8452c' : '#ffd94a');
}

export function drawTitle(ctx, best) {
  const { width, height } = CONFIG;
  ctx.fillStyle = 'rgba(30,16,4,0.45)';
  ctx.fillRect(0, 0, width, height);
  text(ctx, 'TURKEY TROT', width / 2, 190, 84, '#ffe9a8', 'center');
  text(ctx, 'THE GREAT THANKSGIVING ESCAPE', width / 2, 258, 30, '#ffffff', 'center');
  text(ctx, 'Run 1000m from the farmyard to freedom. The farmer is right behind you.', width / 2, 310, 22, '#ffd9a0', 'center');
  text(ctx, 'Jump the fences and pumpkins  •  Duck under the hanging pots  •  Dash to pull away', width / 2, 344, 22, '#ffd9a0', 'center');
  text(ctx, 'SPACE / CLICK — jump      ↓ — duck      SHIFT — dash      M — mute', width / 2, 420, 22, '#ffffff', 'center');
  ctx.fillStyle = '#e8721c';
  roundRect(ctx, width / 2 - 170, 470, 340, 64, 14, '#e8721c');
  text(ctx, '▶  START THE RUN', width / 2, 503, 28, '#ffffff', 'center');
  if (best > 0) text(ctx, `Best score: ${best}`, width / 2, 570, 20, '#ffe9a8', 'center');
  text(ctx, 'A turkey, a farmer, an oven and a carving knife. What could go wrong?', width / 2, 640, 18, 'rgba(255,255,255,0.75)', 'center');
}

export function drawEnd(ctx, kind, score, distance, best) {
  const { width, height } = CONFIG;
  ctx.fillStyle = 'rgba(30,16,4,0.6)';
  ctx.fillRect(0, 0, width, height);
  if (kind === 'escaped') {
    text(ctx, 'ESCAPED!', width / 2, 200, 84, '#7fd35a', 'center');
    text(ctx, 'The turkey made it 1000m — past the barn, past the oven,', width / 2, 280, 24, '#ffffff', 'center');
    text(ctx, 'and into the woods. Thanksgiving is cancelled this year.', width / 2, 314, 24, '#ffffff', 'center');
  } else {
    text(ctx, 'CAUGHT!', width / 2, 200, 84, '#e8452c', 'center');
    text(ctx, 'The farmer finally got his hands on the turkey.', width / 2, 280, 24, '#ffffff', 'center');
    text(ctx, 'The oven was already warm. Better luck next run.', width / 2, 314, 24, '#ffffff', 'center');
  }
  text(ctx, `SCORE ${score}    •    DISTANCE ${Math.floor(distance)}m`, width / 2, 390, 28, '#ffe9a8', 'center');
  if (score >= best && score > 0) text(ctx, 'NEW BEST!', width / 2, 436, 24, '#ffd94a', 'center');
  ctx.fillStyle = '#e8721c';
  roundRect(ctx, width / 2 - 170, 480, 340, 64, 14, '#e8721c');
  text(ctx, '↻  RUN AGAIN  [R]', width / 2, 513, 28, '#ffffff', 'center');
}
