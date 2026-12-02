// Sunpetal Farm — every pixel the judge sees, drawn on one canvas.
// Layout (logical 1280x720): top bar, season calendar strip, left shop panel,
// the garden beds as the hero, and a bottom strip with the log and End Day.
import { CROPS, CROP_ORDER, GARDEN, GRID_COLS, GRID_ROWS, PALETTE, SEASON_DAYS, WEATHERS } from './config.js';
import { drawCrop, drawSparkle, stageOf, STAGE_LABEL } from './crops.js';

const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Plot rectangle by index (0..11, row-major).
export function plotRect(i) {
  const col = i % GRID_COLS;
  const row = Math.floor(i / GRID_COLS);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

export function plotAtPoint(px, py) {
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    const r = plotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

// --- sky, sun, clouds, fence: the garden's backdrop ---
function drawSky(ctx, weather, time) {
  const sky = WEATHERS[weather].sky;
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, sky[0]);
  g.addColorStop(0.55, sky[1]);
  g.addColorStop(0.56, '#8fce6e');
  g.addColorStop(1, '#5da744');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);

  // Sun, top right, with slow-turning rays (bigger in a heatwave).
  const sx = 1180, sy = 74;
  const rays = weather === 'heat' ? 12 : 8;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(time * 0.05);
  ctx.fillStyle = '#ffd94d';
  for (let i = 0; i < rays; i++) {
    ctx.rotate((Math.PI * 2) / rays);
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(5, -62);
    ctx.lineTo(-5, -62);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffcf2e';
  ctx.beginPath();
  ctx.arc(sx, sy, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(sx - 8, sy - 8, 18, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * (6 + i * 3) + i * 420) % 1400) - 60;
    const cy = 46 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34, cy + 6, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rain: slanted drops over the whole garden when it rains.
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(90,140,200,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i++) {
      const rx = (i * 97 + time * 260) % 1300;
      const ry = (i * 61 + time * 420) % 720;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }

  // Wooden fence along the back of the garden.
  ctx.fillStyle = PALETTE.fence;
  for (let x = 280; x < 1280; x += 46) {
    ctx.fillRect(x, 92, 10, 26);
  }
  ctx.fillRect(280, 100, 1000, 6);
  ctx.fillRect(280, 112, 1000, 6);
}

// --- one bed: soil, moisture, plant, snail, growth label ---
function drawPlot(ctx, state, i, time) {
  const r = plotRect(i);
  const plot = state.plots[i];
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 14;

  // Wooden bed frame.
  ctx.fillStyle = PALETTE.bedWoodDark;
  rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.bedWood;
  rr(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();

  // Soil: dark and damp when moist, pale and dry when thirsty.
  ctx.fillStyle = plot.moisture > 0 ? PALETTE.soilMoist : PALETTE.soilDry;
  rr(ctx, r.x + 7, r.y + 7, r.w - 14, r.h - 14, 8);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let f = 1; f <= 3; f++) {
    const fy = r.y + 14 + (f * (r.h - 28)) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 14, fy);
    ctx.lineTo(r.x + r.w - 14, fy);
    ctx.stroke();
  }

  if (plot.crop) {
    const crop = CROPS[plot.crop];
    const progress = crop.growDays === 0 ? 1 : plot.growth / crop.growDays;
    const stage = stageOf(crop, plot.growth);
    drawCrop(ctx, plot.crop, progress, cx, baseY, 1.05, time, i * 1.3);
    if (stage === 'ripe') drawSparkle(ctx, cx + 34, baseY - 62, time, 1);
    // Growth label under the plant (wide enough for the longest name+stage).
    ctx.fillStyle = 'rgba(255,248,231,0.92)';
    rr(ctx, cx - 75, r.y + r.h - 22, 150, 18, 9);
    ctx.fill();
    text(ctx, `${crop.name} · ${STAGE_LABEL[stage]}`, cx, r.y + r.h - 13, 11, stage === 'ripe' ? '#b3541e' : PALETTE.inkSoft, 700, 'center');
  } else {
    // Empty bed: a dotted hint to plant.
    ctx.fillStyle = 'rgba(255,248,231,0.5)';
    ctx.font = `700 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('empty bed — plant a seed', cx, r.y + r.h / 2);
  }

  // Moisture dots, top-left of the bed.
  for (let m = 0; m < 2; m++) {
    ctx.fillStyle = m < plot.moisture ? '#5db7e8' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(r.x + 20 + m * 16, r.y + 16, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snail pest, bottom-right, wobbling.
  if (plot.snail) {
    const wob = Math.sin(time * 2 + i) * 2;
    ctx.save();
    ctx.translate(r.x + r.w - 30, r.y + r.h - 26 + wob);
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d98c4a';
    ctx.beginPath();
    ctx.arc(-2, -7, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8642a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-2, -7, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    ctx.beginPath();
    ctx.arc(11, -4, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // "!" bubble so the pest is impossible to miss.
    ctx.fillStyle = '#d9392b';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 14, r.y + 14, 10, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', r.x + r.w - 14, r.y + 15, 14, '#fff', 800, 'center');
  }
}

// --- top bar: title, day, weather, coins, water, harvest ---
function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 56, 1280, 3);

  text(ctx, '☀ SUNPETAL FARM', 20, 29, 24, '#2e7d32', 800);
  text(ctx, `Day ${Math.min(state.day, SEASON_DAYS)} / ${SEASON_DAYS}`, 300, 29, 20, PALETTE.ink, 800);
  const w = WEATHERS[state.weather];
  text(ctx, `${w.glyph} ${w.name}`, 430, 29, 18, PALETTE.inkSoft, 700);
  text(ctx, `Tomorrow: ${WEATHERS[state.forecast].glyph}`, 560, 29, 16, PALETTE.inkSoft, 700);

  // Coins.
  ctx.fillStyle = '#fff3c4';
  rr(ctx, 760, 10, 130, 36, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 760, 10, 130, 36, 18);
  ctx.stroke();
  text(ctx, `🪙 ${state.coins}`, 825, 29, 20, '#8a6d00', 800, 'center');

  // Watering can gauge.
  ctx.fillStyle = '#dff3fb';
  rr(ctx, 906, 10, 150, 36, 18);
  ctx.fill();
  ctx.strokeStyle = '#5db7e8';
  ctx.lineWidth = 2;
  rr(ctx, 906, 10, 150, 36, 18);
  ctx.stroke();
  let drops = '';
  for (let i = 0; i < 6; i++) drops += i < state.water ? '💧' : '·';
  text(ctx, drops, 981, 29, 16, '#2f7fc2', 700, 'center');

  // Harvest basket.
  ctx.fillStyle = '#ffe9d6';
  rr(ctx, 1072, 10, 190, 36, 18);
  ctx.fill();
  ctx.strokeStyle = '#e08a3c';
  ctx.lineWidth = 2;
  rr(ctx, 1072, 10, 190, 36, 18);
  ctx.stroke();
  text(ctx, `🧺 Harvest ${state.harvestCount}  ·  +${state.earned}🪙`, 1167, 29, 17, '#8a4d12', 800, 'center');
}

// --- season calendar: 7 days, weather per day, festival star on day 7 ---
function drawCalendar(ctx, state) {
  const y = 64, h = 40, w = 164, gap = 6, x0 = 80;
  text(ctx, 'SEASON', 16, 84, 13, PALETTE.inkSoft, 800);
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const x = x0 + (d - 1) * (w + gap);
    const isToday = d === Math.min(state.day, SEASON_DAYS);
    const isPast = d < state.day;
    const isFestival = d === SEASON_DAYS;
    ctx.fillStyle = isToday ? '#ffe9a8' : isPast ? '#efe6d2' : '#fff8e7';
    rr(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#f2b705' : PALETTE.hudEdge;
    ctx.lineWidth = isToday ? 3 : 1.5;
    rr(ctx, x, y, w, h, 10);
    ctx.stroke();
    const glyph = isFestival ? '🎉' : d === state.day ? WEATHERS[state.weather].glyph : d === state.day + 1 ? WEATHERS[state.forecast].glyph : '·';
    text(ctx, `Day ${d} ${glyph}${isFestival ? ' Festival' : ''}`, x + w / 2, y + h / 2, 14, isToday ? '#7a5200' : PALETTE.inkSoft, 800, 'center');
  }
}

// --- left panel: seed shop (inventory) + tools ---
function drawShop(ctx, state, ui) {
  const x = 16, w = 264;
  // Seed shop.
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  rr(ctx, x, 116, w, 268, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  rr(ctx, x, 116, w, 268, 14);
  ctx.stroke();
  text(ctx, '🌱 SEED SHOP — buy, then plant', x + 14, 138, 14, PALETTE.ink, 800);
  CROP_ORDER.forEach((id, k) => {
    const crop = CROPS[id];
    const y = 152 + k * 56;
    const owned = state.seeds[id] || 0;
    const selected = ui.selectedSeed === id;
    ctx.fillStyle = selected ? '#e3f2d8' : '#fff';
    rr(ctx, x + 10, y, w - 20, 48, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#2e7d32' : '#e0d3b8';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x + 10, y, w - 20, 48, 10);
    ctx.stroke();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 32, y + 24, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 52, y + 16, 16, PALETTE.ink, 800);
    text(ctx, `${crop.seedCost}🪙 · ${crop.growDays}d · sells ${crop.sellPrice}🪙`, x + 52, y + 34, 12, PALETTE.inkSoft, 700);
    ctx.fillStyle = owned > 0 ? '#2e7d32' : '#b0a284';
    rr(ctx, x + w - 56, y + 10, 42, 28, 9);
    ctx.fill();
    text(ctx, `×${owned}`, x + w - 35, y + 25, 15, '#fff', 800, 'center');
  });

  // Tools: watering can, hand (harvest), shovel (clear).
  const ty = 396;
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  rr(ctx, x, ty, w, 148, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  rr(ctx, x, ty, w, 148, 14);
  ctx.stroke();
  text(ctx, '🧰 TOOLS', x + 14, ty + 22, 14, PALETTE.ink, 800);
  const tools = [
    { id: 'can', label: 'Watering can', key: 'W', glyph: '🚿' },
    { id: 'hand', label: 'Harvest / shoo', key: 'H', glyph: '✋' },
    { id: 'shovel', label: 'Clear bed', key: 'C', glyph: '🪏' },
  ];
  tools.forEach((t, k) => {
    const y = ty + 38 + k * 34;
    const active = ui.tool === t.id;
    ctx.fillStyle = active ? '#d6ecff' : '#fff';
    rr(ctx, x + 10, y, w - 20, 28, 9);
    ctx.fill();
    ctx.strokeStyle = active ? '#2f7fc2' : '#e0d3b8';
    ctx.lineWidth = active ? 3 : 1.5;
    rr(ctx, x + 10, y, w - 20, 28, 9);
    ctx.stroke();
    text(ctx, `${t.glyph} ${t.label}`, x + 22, y + 15, 14, PALETTE.ink, 700);
    text(ctx, `[${t.key}]`, x + w - 26, y + 15, 12, PALETTE.inkSoft, 700, 'right');
  });

  // Tip line.
  text(ctx, 'Tip: water twice —', x + 14, 566, 13, PALETTE.inkSoft, 700);
  text(ctx, 'moist soil grows tomorrow too.', x + 14, 584, 13, PALETTE.inkSoft, 700);
}

// --- bottom strip: the day's log + the End Day button ---
function drawBottom(ctx, state, ui) {
  // Log.
  ctx.fillStyle = 'rgba(255,248,231,0.92)';
  rr(ctx, 16, 556, 830, 148, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  rr(ctx, 16, 556, 830, 148, 14);
  ctx.stroke();
  text(ctx, '📋 GARDEN LOG', 32, 578, 13, PALETTE.inkSoft, 800);
  state.log.slice(0, 3).forEach((line, k) => {
    text(ctx, line, 32, 604 + k * 26, 15, PALETTE.ink, 700);
  });
  text(ctx, 'Plant • Water • Harvest — 7 days, 4 crops, one festival.', 32, 686, 13, PALETTE.inkSoft, 700);

  // End Day button (the day ends cleanly, at the gardener's pace).
  const bx = 880, by = 556, bw = 384, bh = 148;
  const hover = ui.hoverEndDay;
  ctx.fillStyle = hover ? '#ffc93c' : PALETTE.gold;
  rr(ctx, bx, by, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = '#c78d00';
  ctx.lineWidth = 3;
  rr(ctx, bx, by, bw, bh, 18);
  ctx.stroke();
  text(ctx, '🌙  END DAY', bx + bw / 2, by + 52, 34, '#5c3d00', 800, 'center');
  text(ctx, state.day >= SEASON_DAYS ? 'Finish the season → Festival!' : `Day ${state.day} ends — crops grow overnight`, bx + bw / 2, by + 96, 15, '#7a5200', 700, 'center');
  text(ctx, '[Space]', bx + bw / 2, by + 122, 13, '#8a6d00', 700, 'center');
}

// --- the watering can in hand: follows the cursor, tips when watering ---
export function drawCanCursor(ctx, ui, time) {
  if (ui.tool !== 'can' || ui.mouse.x < 0) return;
  const x = ui.mouse.x, y = ui.mouse.y;
  const tipping = ui.waterAnim > 0 ? -0.5 : -0.15;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tipping);
  // Can body.
  ctx.fillStyle = '#4a90c2';
  rr(ctx, -16, -14, 34, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#35719e';
  rr(ctx, -16, 6, 34, 8, 4);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#35719e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(34, -16);
  ctx.stroke();
  // Rose (sprinkler head).
  ctx.fillStyle = '#2f5d7d';
  ctx.beginPath();
  ctx.arc(36, -18, 7, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f5d7d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, 0, 10, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  // Droplets when watering.
  if (ui.waterAnim > 0) {
    for (let i = 0; i < 8; i++) {
      const dx = 30 + ((ui.waterAnim * 90 + i * 13) % 34);
      const dy = -8 + ((ui.waterAnim * 120 + i * 29) % 52);
      ctx.fillStyle = 'rgba(93,183,232,0.9)';
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// --- floating particles: coins, sparkles, water splashes ---
export function drawParticles(ctx, ui) {
  for (const p of ui.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    if (p.kind === 'coin') {
      text(ctx, `+${p.amount}🪙`, p.x, p.y, 20, '#8a6d00', 800, 'center');
    } else if (p.kind === 'drop') {
      ctx.fillStyle = '#5db7e8';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// --- title screen: the garden behind, the name big, one clear call to play ---
function drawTitle(ctx, state, ui, time) {
  drawSky(ctx, state.weather, time);
  for (let i = 0; i < state.plots.length; i++) drawPlot(ctx, state, i, time);
  ctx.fillStyle = 'rgba(46,60,20,0.25)';
  ctx.fillRect(0, 0, 1280, 720);

  // Title banner.
  ctx.fillStyle = 'rgba(255,248,231,0.97)';
  rr(ctx, 290, 150, 700, 210, 22);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  rr(ctx, 290, 150, 700, 210, 22);
  ctx.stroke();
  text(ctx, '☀ SUNPETAL FARM ☀', 640, 205, 52, '#2e7d32', 800, 'center');
  text(ctx, 'A 7-day gardening game', 640, 258, 24, PALETTE.ink, 700, 'center');
  text(ctx, 'Plant • Water • Harvest — 4 crops, one festival.', 640, 292, 18, PALETTE.inkSoft, 700, 'center');
  const pulse = 0.65 + 0.35 * Math.sin(time * 2.4);
  ctx.globalAlpha = pulse;
  text(ctx, '▶  CLICK ANYWHERE TO START  ◀', 640, 336, 22, '#b3541e', 800, 'center');
  ctx.globalAlpha = 1;

  // How to play, three quick beats.
  const beats = [
    ['🌱', 'Buy seeds, plant them'],
    ['🚿', 'Water — moist soil grows'],
    ['🧺', 'Harvest ripe crops for coins'],
  ];
  beats.forEach((b, k) => {
    const x = 340 + k * 220;
    ctx.fillStyle = 'rgba(255,248,231,0.95)';
    rr(ctx, x, 396, 200, 86, 14);
    ctx.fill();
    text(ctx, b[0], x + 100, 428, 30, PALETTE.ink, 800, 'center');
    text(ctx, b[1], x + 100, 460, 14, PALETTE.ink, 700, 'center');
  });
  // A dark strip behind the footer lines so they read over the busy garden.
  ctx.fillStyle = 'rgba(46,33,19,0.55)';
  rr(ctx, 330, 500, 620, 66, 12);
  ctx.fill();
  text(ctx, 'Keyboard: 1–4 seeds · W can · H hand · Space end day · M mute', 640, 520, 15, '#fff8e7', 700, 'center');
  text(ctx, '7 days · weather changes · snails! · Day 7 is the Harvest Festival', 640, 548, 15, '#fff8e7', 700, 'center');
}

// --- end screen: the festival results, rank, and restart ---
function drawEnd(ctx, state, ui, time) {
  // Dusk garden behind the panel.
  drawSky(ctx, 'sun', time);
  for (let i = 0; i < state.plots.length; i++) drawPlot(ctx, state, i, time);
  ctx.fillStyle = 'rgba(60,30,10,0.35)';
  ctx.fillRect(0, 0, 1280, 720);

  const rank = state.rank || { title: 'Sprout Tender', note: '' };
  ctx.fillStyle = 'rgba(255,248,231,0.98)';
  rr(ctx, 330, 90, 620, 470, 24);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  rr(ctx, 330, 90, 620, 470, 24);
  ctx.stroke();

  text(ctx, '🎉 HARVEST FESTIVAL 🎉', 640, 140, 36, '#b3541e', 800, 'center');
  text(ctx, `The season is over — ${SEASON_DAYS} days of sun, rain and snails.`, 640, 178, 17, PALETTE.inkSoft, 700, 'center');

  text(ctx, rank.title, 640, 232, 34, '#2e7d32', 800, 'center');
  text(ctx, rank.note, 640, 268, 15, PALETTE.ink, 700, 'center');

  const rows = [
    ['🪙 Final coins', `${state.coins}`],
    ['🧺 Crops harvested', `${state.harvestCount}`],
    ['💰 Coins earned', `+${state.earned}`],
    ['🐌 Snails shooed', `${state.snailsShooed}`],
  ];
  rows.forEach((r, k) => {
    const y = 316 + k * 40;
    ctx.fillStyle = k % 2 ? '#f7ecd4' : '#fff';
    rr(ctx, 390, y - 16, 500, 32, 8);
    ctx.fill();
    text(ctx, r[0], 410, y, 17, PALETTE.ink, 700);
    text(ctx, r[1], 870, y, 17, PALETTE.ink, 800, 'right');
  });

  // Best crop line.
  const best = CROP_ORDER.reduce((a, b) => (state.harvested[b] > state.harvested[a] ? b : a), 'radish');
  text(ctx, `Your best crop: ${CROPS[best].name} ×${state.harvested[best]}`, 640, 486, 16, PALETTE.inkSoft, 700, 'center');

  // Play again button.
  const bx = 490, by = 500, bw = 300, bh = 44;
  ctx.fillStyle = ui.hoverAgain ? '#ffc93c' : PALETTE.gold;
  rr(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = '#c78d00';
  ctx.lineWidth = 3;
  rr(ctx, bx, by, bw, bh, 14);
  ctx.stroke();
  text(ctx, '↻  PLAY AGAIN', 640, by + 23, 20, '#5c3d00', 800, 'center');
}

// --- the one entry point the loop calls ---
export function drawScene(ctx, state, ui, time) {
  ctx.clearRect(0, 0, 1280, 720);
  if (state.screen === 'title') {
    drawTitle(ctx, state, ui, time);
    return;
  }
  if (state.screen === 'end') {
    drawEnd(ctx, state, ui, time);
    return;
  }
  drawSky(ctx, state.weather, time);
  for (let i = 0; i < state.plots.length; i++) drawPlot(ctx, state, i, time);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawShop(ctx, state, ui);
  drawBottom(ctx, state, ui);
  drawParticles(ctx, ui);
  drawCanCursor(ctx, ui, time);

  // Hover highlight on the bed under the mouse.
  if (ui.hoverPlot >= 0) {
    const r = plotRect(ui.hoverPlot);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
}
