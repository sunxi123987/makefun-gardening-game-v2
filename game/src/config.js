// Mosslight Garden — config.js
// Every number that tunes the game lives here: the crops, the seasons, the
// weather table, the palette and the economy. Nothing in here touches the
// canvas or the mouse; it only describes the game.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const DAYS_PER_SEASON = 10;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
export const PLOT_ROWS = 3;
export const PLOT_COLS = 4;
export const PLOT_COUNT = PLOT_ROWS * PLOT_COLS;
export const START_COINS = 40;
export const CAN_CHARGES = 8;
export const COMPOST_COST = 3;
export const COMPOST_BONUS = 1.5;

// Eight crops. `days` is how many watered days it takes to ripen; `regrow`
// crops can be harvested twice, the second harvest coming back at half
// growth. `bonus` marks the season that pays extra for this crop.
export const CROPS = [
  { id: 'radish',  name: 'Red Radish',   days: 2, seed: 2,  sell: 5,  regrow: false, color: '#e4574f', leaf: '#4da34d', bonus: 'Spring', star: false },
  { id: 'pea',     name: 'Pea Vine',     days: 3, seed: 3,  sell: 8,  regrow: true,  color: '#7bc043', leaf: '#3f7d33', bonus: 'Spring', star: false },
  { id: 'bean',    name: 'Golden Bean',  days: 3, seed: 3,  sell: 9,  regrow: false, color: '#f2b705', leaf: '#4da34d', bonus: 'Summer', star: true },
  { id: 'carrot',  name: 'Star Carrot',  days: 4, seed: 4,  sell: 11, regrow: false, color: '#f28c28', leaf: '#3f7d33', bonus: 'Autumn', star: false },
  { id: 'pepper',  name: 'Ember Pepper', days: 5, seed: 6,  sell: 15, regrow: false, color: '#d93829', leaf: '#2f6b2f', bonus: 'Autumn', star: true },
  { id: 'melon',   name: 'Moon Melon',   days: 6, seed: 7,  sell: 19, regrow: true,  color: '#a8d94e', leaf: '#2f6b2f', bonus: 'Summer', star: false },
  { id: 'berry',   name: 'Cloud Berry',  days: 7, seed: 9,  sell: 25, regrow: false, color: '#6a8fd8', leaf: '#3f7d33', bonus: 'Winter', star: false },
  { id: 'pumpkin', name: 'Frost Pumpkin', days: 9, seed: 12, sell: 36, regrow: false, color: '#e8821e', leaf: '#2f6b2f', bonus: 'Winter', star: true },
];

export const SEASONS = [
  { name: 'Spring', icon: '🌱', sky: '#bfe3c0', grass: '#8fc97e', soil: '#7a5230', bonus2: ['radish', 'pea'],    star: 'bean' },
  { name: 'Summer', icon: '☀️', sky: '#ffe9a8', grass: '#7cc46a', soil: '#7a5230', bonus2: ['bean', 'melon'],  star: 'pepper' },
  { name: 'Autumn', icon: '🍂', sky: '#f7c98f', grass: '#a8b45e', soil: '#6e4a28', bonus2: ['carrot', 'pepper'], star: 'melon' },
  { name: 'Winter', icon: '❄️', sky: '#dfe9f5', grass: '#b9cdb4', soil: '#5d4126', bonus2: ['berry', 'radish'],  star: 'pumpkin' },
];

// Weather for a day: what it does to every plot when the day ends.
export const WEATHER = {
  sunny:    { icon: '☀️', label: 'Sunny',    moisture: -1, growth: 0, text: 'Sun shines, soil dries a little' },
  cloudy:   { icon: '☁️', label: 'Cloudy',   moisture: -1, growth: 0, text: 'Grey skies, steady growing' },
  rain:     { icon: '🌧️', label: 'Rain',     moisture: 3,  growth: 1, text: 'Rain soaks every bed for free' },
  heatwave: { icon: '🔥', label: 'Heatwave', moisture: -2, growth: 0, text: 'Hot sun bakes the soil dry' },
  snow:     { icon: '❄️', label: 'Snow',     moisture: 1,  growth: 0, text: 'Snow blankets the beds' },
};

export const PALETTE = {
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#3a2c1c',
  softInk: '#7a6a52',
  gold: '#f2b705',
  green: '#3f8f3a',
  red: '#c0392b',
  blue: '#2f6fb2',
  bar: '#fff3d0',
};

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

// Multiplier a crop sells for in a season: x3 for the season star, x2 for
// the season's two bonus crops, x1 otherwise.
export function seasonMultiplier(crop, seasonName) {
  const season = SEASONS.find((s) => s.name === seasonName);
  if (!season) return 1;
  if (season.star === crop.id) return 3;
  if (season.bonus2.includes(crop.id)) return 2;
  return 1;
}
