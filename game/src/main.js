// Sunpetal Farm — bootstrap and the game loop.
// The page is one canvas scaled to the window; the loop draws the scene,
// ticks the particles and the watering-can animation, and answers input at once.
import { VIEW_W, VIEW_H } from './config.js';
import { newSeason, finalRank } from './state.js';
import { drawScene } from './render.js';
import { handleClick, handleKey, handleHover } from './input.js';
import { playSound, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// ?shot=start|play|rain|end&seed=N renders one deterministic scene (screenshots).
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 1);

let pair = shotName ? applyShot(shotName, shotSeed) : { state: newSeason(20261202), ui: freshUi() };
let state = pair.state;
let ui = pair.ui;

function freshUi() {
  return {
    tool: 'hand', selectedSeed: null,
    mouse: { x: -1, y: -1 }, hoverPlot: -1, hoverEndDay: false, hoverAgain: false,
    waterAnim: 0, particles: [],
    restart: () => restartSeason(),
  };
}

// The ui object the shot scenes build has no restart; attach it here.
if (!ui.restart) ui.restart = () => restartSeason();

function restartSeason() {
  const keepShot = shotName;
  state = newSeason(20261202 + Math.floor(Math.random() * 100000));
  ui = freshUi();
  if (keepShot) {
    // A screenshot scene restarts into itself, so retakes stay deterministic.
    pair = applyShot(keepShot, shotSeed);
    state = pair.state;
    ui = pair.ui;
    if (!ui.restart) ui.restart = () => restartSeason();
  }
  state.screen = 'play';
  announce('A new season begins. Plant your first seeds.');
}

// Screen-reader status line: the game is visual, but its state is announced.
function announce(line) {
  if (statusEl) statusEl.textContent = line;
}

// Logical 1280x720 coordinates from a pointer event, whatever the canvas size.
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  handleHover(state, ui, p.x, p.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  const before = state.screen;
  handleClick(state, ui, p.x, p.y, playSound);
  if (state.screen !== before) announce(state.screen === 'play' ? 'Season started.' : 'Season over.');
  if (state.over && !state.rank) state.rank = finalRank(state.coins);
  canvas.focus();
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(state, ui, event.key, playSound, toggleMute);
  if (state.over && !state.rank) state.rank = finalRank(state.coins);
});

canvas.addEventListener('pointerleave', () => {
  ui.mouse.x = -1;
  ui.mouse.y = -1;
  ui.hoverPlot = -1;
});

// The loop: draw, tick particles and the can animation, keep 60fps honest.
let last = performance.now();
let time = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;

  if (ui.waterAnim > 0) ui.waterAnim = Math.max(0, ui.waterAnim - dt * 1.4);
  ui.particles = ui.particles.filter((p) => {
    p.life -= dt;
    p.y -= dt * 34;
    return p.life > 0;
  });

  drawScene(ctx, state, ui, time);
  requestAnimationFrame(frame);
}

announce('Sunpetal Farm loaded. Click anywhere to start your season.');
requestAnimationFrame(frame);
