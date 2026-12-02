// Sunpetal Farm — shared constants: one season, one garden, four crops.
// Every number the game balances on lives here so tuning never touches logic.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const SEASON_DAYS = 7;
export const FESTIVAL_DAY = 7;
export const START_COINS = 20;
export const WATER_PER_DAY = 6;
export const GRID_COLS = 4;
export const GRID_ROWS = 3;

// Garden bed layout (canvas pixels, logical 1280x720 view).
export const GARDEN = { x: 296, y: 116, plotW: 228, plotH: 132, gapX: 18, gapY: 16 };

// Four crops, four different schedules: the fast cheap one funds the slow rich one.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', growDays: 1, seedCost: 2, sellPrice: 5,
    color: '#e2496b', leaf: '#3f9e4d', blurb: 'Ready tomorrow',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', growDays: 2, seedCost: 3, sellPrice: 9,
    color: '#f07f2e', leaf: '#4aa84f', blurb: 'Ready in 2 days',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', growDays: 3, seedCost: 5, sellPrice: 16,
    color: '#d9392b', leaf: '#2f8f3a', blurb: 'Ready in 3 days',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', growDays: 5, seedCost: 8, sellPrice: 30,
    color: '#f59a1b', leaf: '#3c8f45', blurb: 'Ready in 5 days',
  },
};
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin'];

export const WEATHERS = {
  sun: { id: 'sun', name: 'Sunny', glyph: '☀', sky: ['#bfe6f7', '#fdf3c9'] },
  rain: { id: 'rain', name: 'Rain', glyph: '🌧', sky: ['#a9c3d4', '#dfe9ee'] },
  heat: { id: 'heat', name: 'Heatwave', glyph: '🔥', sky: ['#ffd9a0', '#fff1c9'] },
};

// Festival ranks by final coins: the season's verdict on the gardener.
export const RANKS = [
  { min: 170, title: 'Master of Sunpetal', note: 'A legendary harvest. The whole valley talks about your beds.' },
  { min: 130, title: 'Harvest Hero', note: 'Baskets overflowed all week. The festival crowd cheers your name.' },
  { min: 90, title: 'Green Thumb', note: 'A fine, fat season. Your tomatoes are the talk of the market.' },
  { min: 50, title: 'Bed Keeper', note: 'A steady season. The soil likes you — come back and grow bigger.' },
  { min: 0, title: 'Sprout Tender', note: 'Every master gardener starts with one small sprout. Try again!' },
];

// Warm, hand-painted palette: soil browns, leaf greens, sun gold.
export const PALETTE = {
  soilDry: '#8a5a33', soilMoist: '#5e3a1e', soilEdge: '#4a2c14',
  bedWood: '#a9713f', bedWoodDark: '#8a5a2e',
  grass: '#79c25f', grassDark: '#5da744', fence: '#c89a63',
  hud: '#fff8e7', hudEdge: '#d9b380', ink: '#3a2a18', inkSoft: '#7a5c38',
  gold: '#f2b705', red: '#d9392b', blue: '#2f7fc2',
};
