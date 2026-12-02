// Sunpetal Farm — the season's state and every rule that moves it.
// One season is 7 days. Water and soil carry between days: a plot watered twice
// stays moist and grows a second day for free, so watering is a plan, not a chore.
import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, SEASON_DAYS, START_COINS, WATER_PER_DAY } from './config.js';
import { makeRng, pick, intBetween, shuffled } from './random.js';

// A plot: empty, or a crop with growth days banked and moisture 0..2.
export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, snail: false, justPlanted: false };
}

export function newSeason(seed) {
  const rng = makeRng(seed || 20261202);
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    seed: seed || 20261202,
    day: 1,
    coins: START_COINS,
    water: WATER_PER_DAY,
    seeds: { radish: 2, carrot: 1, tomato: 0, pumpkin: 0 },
    harvested: { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    harvestCount: 0,
    earned: 0,
    spent: 0,
    plots,
    weather: 'sun',
    forecast: 'sun',
    snailsEaten: 0,
    snailsShooed: 0,
    screen: 'title', // title | play | end
    over: false,
    log: ['Welcome to Sunpetal Farm! Plant your first seeds.'],
    rng,
  };
}

// --- shop: seeds are an inventory, bought with coins, planted from it ---
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop || state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.spent += crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  pushLog(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

export function plantSeed(state, plotIndex, cropId) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop) return false;
  if ((state.seeds[cropId] || 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.justPlanted = true;
  pushLog(state, `Planted ${CROPS[cropId].name} in bed ${plotIndex + 1}.`);
  return true;
}

// --- watering: 1 water raises moisture 1 (max 2); moisture is what grows crops ---
export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop || state.water <= 0) return false;
  if (plot.moisture >= 2) return false;
  state.water -= 1;
  plot.moisture += 1;
  plot.justPlanted = false;
  return true;
}

// --- harvest: only a ripe crop pays; the coins land at once ---
export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return false;
  const crop = CROPS[plot.crop];
  if (plot.growth < crop.growDays) return false;
  state.coins += crop.sellPrice;
  state.earned += crop.sellPrice;
  state.harvested[plot.crop] += 1;
  state.harvestCount += 1;
  pushLog(state, `Harvested ${crop.name} for ${crop.sellPrice} coins!`);
  state.plots[plotIndex] = emptyPlot();
  return true;
}

// --- clear: pull a crop out (no refund) to free the bed for something better ---
export function clearPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return false;
  pushLog(state, `Cleared the ${CROPS[plot.crop].name} from bed ${plotIndex + 1}.`);
  state.plots[plotIndex] = emptyPlot();
  return true;
}

// --- snails: click to shoo; left alone they eat a growth stage at night ---
export function shooSnail(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.snail) return false;
  plot.snail = false;
  state.snailsShooed += 1;
  pushLog(state, 'Shooed a snail away!');
  return true;
}

// --- the day ends: growth, weather, pests, and the next morning ---
export function endDay(state) {
  if (state.over) return;
  const rng = state.rng;

  // Growth: a moist plot grows one day and dries one level; a dry plot stalls.
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (plot.snail) {
      // A snail eats a stage of growth (or the sprout itself) overnight.
      if (plot.growth <= 0) {
        pushLog(state, `A snail ate the ${CROPS[plot.crop].name} sprout!`);
        plot.crop = null;
      } else {
        plot.growth -= 1;
        pushLog(state, `A snail nibbled the ${CROPS[plot.crop].name}.`);
      }
      plot.snail = false;
      state.snailsEaten += 1;
      continue;
    }
    if (plot.moisture > 0) {
      const crop = CROPS[plot.crop];
      plot.growth = Math.min(crop.growDays, plot.growth + 1);
      plot.moisture -= 1;
    }
    plot.justPlanted = false;
  }

  // Weather for the new day: rain waters everything, heat dries everything.
  const roll = rng();
  const nextWeather = roll < 0.55 ? 'sun' : roll < 0.8 ? 'rain' : 'heat';
  if (nextWeather === 'rain') {
    for (const plot of state.plots) {
      if (plot.crop) plot.moisture = Math.min(2, plot.moisture + 1);
    }
    pushLog(state, 'Rain overnight — every bed is watered!');
  } else if (nextWeather === 'heat') {
    for (const plot of state.plots) {
      if (plot.crop) plot.moisture = Math.max(0, plot.moisture - 1);
    }
    pushLog(state, 'A heatwave dried the beds out.');
  }
  state.weather = nextWeather;
  state.forecast = roll < 0.55 ? pick(rng, ['sun', 'rain']) : pick(rng, ['sun', 'heat', 'rain']);
  state.water = WATER_PER_DAY;

  // Snails arrive from day 2: one or two, on planted beds.
  if (state.day >= 2) {
    const planted = state.plots.map((p, i) => (p.crop ? i : -1)).filter((i) => i >= 0);
    const count = planted.length > 4 ? intBetween(rng, 1, 2) : 1;
    for (const idx of shuffled(rng, planted).slice(0, count)) {
      state.plots[idx].snail = true;
    }
    if (planted.length > 0) pushLog(state, 'Snails are in the beds — click them to shoo!');
  }

  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.over = true;
    state.screen = 'end';
    pushLog(state, `Harvest Festival! You finished with ${state.coins} coins.`);
  }
}

// The season's verdict, by final coins.
export function finalRank(coins) {
  // Ranks live in config; keep the lookup here so render never imports config twice.
  if (coins >= 170) return { title: 'Master of Sunpetal', note: 'A legendary harvest. The whole valley talks about your beds.' };
  if (coins >= 130) return { title: 'Harvest Hero', note: 'Baskets overflowed all week. The festival crowd cheers your name.' };
  if (coins >= 90) return { title: 'Green Thumb', note: 'A fine, fat season. Your tomatoes are the talk of the market.' };
  if (coins >= 50) return { title: 'Bed Keeper', note: 'A steady season. The soil likes you — come back and grow bigger.' };
  return { title: 'Sprout Tender', note: 'Every master gardener starts with one small sprout. Try again!' };
}

// How many seeds the gardener owns in total (for the inventory line).
export function seedTotal(state) {
  return CROP_ORDER.reduce((n, id) => n + (state.seeds[id] || 0), 0);
}

export function ripeCount(state) {
  return state.plots.filter((p) => p.crop && p.growth >= CROPS[p.crop].growDays).length;
}

function pushLog(state, line) {
  state.log.unshift(line);
  if (state.log.length > 4) state.log.length = 4;
}
