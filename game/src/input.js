// Sunpetal Farm — mouse and keyboard: every click answers at once.
// Tools: seeds (1-4), watering can (W), hand (H), shovel (C). Space ends the day.
import { CROPS, CROP_ORDER } from './config.js';
import { buySeed, plantSeed, waterPlot, harvestPlot, clearPlot, shooSnail, endDay } from './state.js';
import { plotAtPoint } from './render.js';

// Shop card hit-boxes, mirroring render.js drawShop (seed cards at x 26..270).
function seedCardAt(px, py) {
  if (px < 26 || px > 270) return -1;
  for (let k = 0; k < CROP_ORDER.length; k++) {
    const y = 152 + k * 56;
    if (py >= y && py <= y + 48) return k;
  }
  return -1;
}

// Tool button hit-boxes, mirroring render.js (tools at x 26..270, y 434..).
function toolAt(px, py) {
  if (px < 26 || px > 270) return null;
  const ids = ['can', 'hand', 'shovel'];
  for (let k = 0; k < 3; k++) {
    const y = 396 + 38 + k * 34;
    if (py >= y && py <= y + 28) return ids[k];
  }
  return null;
}

function inEndDay(px, py) {
  return px >= 880 && px <= 1264 && py >= 556 && py <= 704;
}

function inPlayAgain(px, py) {
  return px >= 490 && px <= 790 && py >= 500 && py <= 544;
}

// One click, in logical canvas coordinates. Returns a sound name to play, or null.
export function handleClick(state, ui, px, py, playSound) {
  // Title screen: any click starts the season.
  if (state.screen === 'title') {
    state.screen = 'play';
    playSound('start');
    return;
  }
  // End screen: only Play Again matters.
  if (state.screen === 'end') {
    if (inPlayAgain(px, py)) {
      ui.restart();
      playSound('start');
    }
    return;
  }

  // End Day button.
  if (inEndDay(px, py)) {
    doEndDay(state, ui, playSound);
    return;
  }

  // Seed shop: click a card once to BUY, click again to SELECT it for planting.
  const card = seedCardAt(px, py);
  if (card >= 0) {
    const id = CROP_ORDER[card];
    if (ui.selectedSeed === id && (state.seeds[id] || 0) > 0) {
      // Already selected and owned: a second click buys one more.
      if (buySeed(state, id)) playSound('coin');
    } else if ((state.seeds[id] || 0) > 0) {
      ui.selectedSeed = id;
      ui.tool = 'seed';
      playSound('click');
    } else {
      if (buySeed(state, id)) {
        ui.selectedSeed = id;
        ui.tool = 'seed';
        playSound('coin');
      } else {
        playSound('deny');
      }
    }
    return;
  }

  // Tool buttons.
  const tool = toolAt(px, py);
  if (tool) {
    ui.tool = tool;
    ui.selectedSeed = null;
    playSound('click');
    return;
  }

  // The beds: snails first (any tool shoos), then the selected tool's job.
  const plot = plotAtPoint(px, py);
  if (plot >= 0) {
    const p = state.plots[plot];
    if (p.snail) {
      if (shooSnail(state, plot)) playSound('shoo');
      return;
    }
    if (ui.tool === 'seed' && ui.selectedSeed) {
      if (plantSeed(state, plot, ui.selectedSeed)) {
        playSound('plant');
        ui.particles.push({ kind: 'drop', x: px, y: py - 20, life: 0.5, max: 0.5 });
        if ((state.seeds[ui.selectedSeed] || 0) === 0) {
          ui.selectedSeed = null;
          ui.tool = 'hand';
        }
      } else {
        playSound('deny');
      }
      return;
    }
    if (ui.tool === 'can') {
      if (waterPlot(state, plot)) {
        ui.waterAnim = 1;
        playSound('water');
        for (let i = 0; i < 6; i++) {
          ui.particles.push({
            kind: 'drop',
            x: px + (Math.random() - 0.5) * 60,
            y: py + (Math.random() - 0.5) * 30,
            life: 0.6, max: 0.6,
          });
        }
      } else {
        playSound('deny');
      }
      return;
    }
    if (ui.tool === 'shovel') {
      if (clearPlot(state, plot)) playSound('clear');
      else playSound('deny');
      return;
    }
    // Hand: harvest a ripe crop; the coin pop shows what it paid.
    const ripe = state.plots[plot];
    const price = ripe.crop && ripe.growth >= CROPS[ripe.crop].growDays ? CROPS[ripe.crop].sellPrice : 0;
    if (price > 0 && harvestPlot(state, plot)) {
      playSound('harvest');
      ui.particles.push({ kind: 'coin', x: px, y: py - 30, amount: price, life: 0.9, max: 0.9 });
    } else {
      playSound('deny');
    }
  }
}

function doEndDay(state, ui, playSound) {
  const before = state.day;
  endDay(state, ui);
  if (state.day !== before || state.over) {
    playSound(state.over ? 'festival' : 'night');
  }
}

// Keyboard: 1-4 seeds, W can, H hand, C shovel, Space end day, M mute.
export function handleKey(state, ui, key, playSound, toggleMute) {
  if (key === 'm' || key === 'M') {
    toggleMute();
    return;
  }
  if (state.screen === 'title') {
    if (key === ' ' || key === 'Enter') {
      state.screen = 'play';
      playSound('start');
    }
    return;
  }
  if (state.screen === 'end') {
    if (key === ' ' || key === 'Enter' || key === 'r' || key === 'R') ui.restart();
    return;
  }
  if (key >= '1' && key <= '4') {
    const id = CROP_ORDER[Number(key) - 1];
    if ((state.seeds[id] || 0) > 0) {
      ui.selectedSeed = id;
      ui.tool = 'seed';
      playSound('click');
    } else if (buySeed(state, id)) {
      ui.selectedSeed = id;
      ui.tool = 'seed';
      playSound('coin');
    } else {
      playSound('deny');
    }
    return;
  }
  if (key === 'w' || key === 'W') {
    ui.tool = 'can';
    ui.selectedSeed = null;
    playSound('click');
    return;
  }
  if (key === 'h' || key === 'H') {
    ui.tool = 'hand';
    ui.selectedSeed = null;
    playSound('click');
    return;
  }
  if (key === 'c' || key === 'C') {
    ui.tool = 'shovel';
    ui.selectedSeed = null;
    playSound('click');
    return;
  }
  if (key === ' ') {
    doEndDay(state, ui, playSound);
  }
}

// Hover tracking for highlights and the can cursor.
export function handleHover(state, ui, px, py) {
  ui.mouse.x = px;
  ui.mouse.y = py;
  ui.hoverPlot = state.screen === 'play' ? plotAtPoint(px, py) : -1;
  ui.hoverEndDay = state.screen === 'play' && inEndDay(px, py);
  ui.hoverAgain = state.screen === 'end' && inPlayAgain(px, py);
}
