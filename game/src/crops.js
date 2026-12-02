// Sunpetal Farm — how each crop looks at every stage of growth.
// Every crop is drawn from canvas paths (no images): a sprout, a growing plant,
// a mature plant and a ripe, harvest-ready one, each recognisable at a glance.
import { CROPS } from './config.js';

// Growth progress 0..1 mapped to a named stage for the HUD and the drawings.
export function stageOf(crop, growth) {
  const p = crop.growDays === 0 ? 1 : growth / crop.growDays;
  if (p >= 1) return 'ripe';
  if (p >= 0.66) return 'mature';
  if (p >= 0.33) return 'growing';
  return 'sprout';
}

export const STAGE_LABEL = {
  sprout: 'Sprout', growing: 'Growing', mature: 'Almost ripe', ripe: 'Ripe!',
};

// A gentle sway so the garden feels alive; time is seconds since the scene opened.
function sway(time, phase) {
  return Math.sin(time * 1.4 + phase) * 0.05;
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Two small leaves poking out of the soil: every crop starts here.
function drawSprout(ctx, crop, x, y, s, time, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway(time, phase));
  leaf(ctx, -5 * s, 0, 16 * s, -0.5, crop.leaf);
  leaf(ctx, 5 * s, 0, 16 * s, 0.5, crop.leaf);
  ctx.fillStyle = '#2f7a33';
  ctx.fillRect(-2 * s, -4 * s, 4 * s, 5 * s);
  ctx.restore();
}

// Radish: a red globe half-buried, leafy crown on top.
function drawRadish(ctx, crop, p, x, y, s, time, phase) {
  const r = (10 + 16 * p) * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway(time, phase) * (1 - p * 0.5));
  leaf(ctx, -8 * s, -r * 0.9, (18 + 10 * p) * s, -0.6, crop.leaf);
  leaf(ctx, 8 * s, -r * 0.9, (18 + 10 * p) * s, 0.6, crop.leaf);
  leaf(ctx, 0, -r * 1.05, (20 + 8 * p) * s, 0, '#4cb054');
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.arc(0, -r * 0.45, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.8, r * 0.28, r * 0.18, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // Root tail poking into the soil.
  ctx.fillStyle = '#f7e8e8';
  ctx.beginPath();
  ctx.moveTo(-3 * s, r * 0.3);
  ctx.lineTo(3 * s, r * 0.3);
  ctx.lineTo(0, r * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Carrot: feathery top, orange root shoulder showing above the soil.
function drawCarrot(ctx, crop, p, x, y, s, time, phase) {
  const h = (14 + 22 * p) * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway(time, phase));
  for (let i = -2; i <= 2; i++) {
    leaf(ctx, i * 5 * s, -h * 0.55, (16 + 10 * p) * s, i * 0.35, i % 2 ? crop.leaf : '#57b25e');
  }
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.moveTo(-9 * s, -h * 0.5);
  ctx.lineTo(9 * s, -h * 0.5);
  ctx.lineTo(0, h * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c85f1a';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(-5 * s, -h * 0.28); ctx.lineTo(5 * s, -h * 0.28);
  ctx.moveTo(-3.5 * s, -h * 0.12); ctx.lineTo(3.5 * s, -h * 0.12);
  ctx.stroke();
  ctx.restore();
}

// Tomato: a bushy vine with red globes that appear as it matures.
function drawTomato(ctx, crop, p, x, y, s, time, phase) {
  const h = (22 + 26 * p) * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway(time, phase) * 0.7);
  ctx.strokeStyle = '#2f7a33';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-6 * s, -h * 0.5, 0, -h);
  ctx.moveTo(0, -h * 0.4);
  ctx.quadraticCurveTo(10 * s, -h * 0.6, 14 * s, -h * 0.75);
  ctx.moveTo(0, -h * 0.55);
  ctx.quadraticCurveTo(-12 * s, -h * 0.7, -15 * s, -h * 0.85);
  ctx.stroke();
  leaf(ctx, -12 * s, -h * 0.55, 16 * s, -0.9, crop.leaf);
  leaf(ctx, 12 * s, -h * 0.65, 16 * s, 0.9, crop.leaf);
  leaf(ctx, 0, -h * 0.95, 18 * s, 0.2, '#3fae4a');
  const fruits = p < 0.66 ? 1 : p < 1 ? 2 : 3;
  const spots = [[-9, -0.45], [10, -0.62], [0, -0.8]];
  for (let i = 0; i < fruits; i++) {
    const [fx, fy] = spots[i];
    ctx.fillStyle = p >= 1 ? crop.color : '#7fae3f';
    ctx.beginPath();
    ctx.arc(fx * s, fy * h, (6 + 3 * p) * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(fx * s - 2 * s, fy * h - 2 * s, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Pumpkin: wide leaves and one big orange globe that swells as it ripens.
function drawPumpkin(ctx, crop, p, x, y, s, time, phase) {
  const r = (12 + 22 * p) * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway(time, phase) * 0.5);
  ctx.strokeStyle = '#2f7a33';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(18 * s, -8 * s, 26 * s, -16 * s);
  ctx.stroke();
  leaf(ctx, -20 * s, -6 * s, 22 * s, -0.7, crop.leaf);
  leaf(ctx, 18 * s, -10 * s, 20 * s, 0.7, '#46a04e');
  leaf(ctx, 0, -r * 1.15, 20 * s, 0, '#54b25e');
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.5, r, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d97c10';
  ctx.lineWidth = 2 * s;
  for (const off of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(off * r * 0.5, -r * 0.5, r * 0.32, r * 0.8, off * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4a12';
  ctx.fillRect(-2 * s, -r * 1.35, 4 * s, 7 * s);
  ctx.restore();
}

// One entry point: draw any crop at any growth progress (0..1).
export function drawCrop(ctx, cropId, progress, x, y, scale, time, phase) {
  const crop = CROPS[cropId];
  if (!crop) return;
  const s = scale || 1;
  if (progress <= 0.05) {
    drawSprout(ctx, crop, x, y, s, time, phase);
    return;
  }
  if (progress < 0.33) {
    // Between sprout and growing: a sprout with a stem starting up.
    drawSprout(ctx, crop, x, y, s * 1.15, time, phase);
    return;
  }
  if (cropId === 'radish') drawRadish(ctx, crop, progress, x, y, s, time, phase);
  else if (cropId === 'carrot') drawCarrot(ctx, crop, progress, x, y, s, time, phase);
  else if (cropId === 'tomato') drawTomato(ctx, crop, progress, x, y, s, time, phase);
  else drawPumpkin(ctx, crop, progress, x, y, s, time, phase);
}

// A ripe crop sparkles so the eye finds harvests at once.
export function drawSparkle(ctx, x, y, time, scale) {
  const s = scale || 1;
  const tw = 0.5 + 0.5 * Math.sin(time * 3 + x);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = `rgba(255, 236, 130, ${0.55 + 0.45 * tw})`;
  const r = 5 * s * (0.8 + 0.3 * tw);
  ctx.fillRect(-r, -1.2 * s, r * 2, 2.4 * s);
  ctx.fillRect(-1.2 * s, -r, 2.4 * s, r * 2);
  ctx.restore();
}
