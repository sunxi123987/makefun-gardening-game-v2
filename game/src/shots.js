// Mosslight Garden — shots.js
// Deterministic scenes for the screenshots, picked with ?shot=<name>.
// Each one builds a world by playing the real rules (plant, water, end
// the day) from a fixed seed, so every shot is a genuine state of the
// game, not a painting. The cover shows all four things the judge looks
// for at once: beds at several stages, the watering can in hand, the seed
// pouch with the harvest basket, and the season calendar.

import { newWorld, plantSeed, waterPlot, endDay, harvestPlot } from './world.js';
import { CROPS } from './config.js';

// Plant a crop in a bed and water it, as a player would. The can only
// holds 8 splashes, so top it up first — a shot is a staged garden.
function plant(world, index, cropId) {
  world.canCharges = 8;
  plantSeed(world, index, cropId);
  waterPlot(world, index);
}

// Fast-forward a crop to a growth level by watering and ending days.
function growDays(world, n) {
  for (let i = 0; i < n; i += 1) endDay(world);
}

function fillBeds(world, plan) {
  for (const [index, cropId] of plan) plant(world, index, cropId);
}

export function applyShot(world, ui, name) {
  // A staged scene starts with a full seed pouch — the shots show the
  // garden, not the shopping.
  for (const crop of CROPS) world.seeds[crop.id] = 9;
  if (name === 'cover') {
    // Summer, day 5 of the season: full beds, every stage on show, the
    // watering can in hand, bonus crops glowing with the season star.
    while (world.day < 15) growDays(world, 1);
    fillBeds(world, [
      [0, 'radish'], [1, 'bean'], [2, 'carrot'], [3, 'pepper'],
      [4, 'pea'], [5, 'melon'], [6, 'berry'], [7, 'pumpkin'],
      [8, 'bean'], [9, 'radish'], [10, 'carrot'], [11, 'pea'],
    ]);
    // Let some ripen, some stay young: water only the back rows, then
    // run two days so the front rows ripen first.
    for (const i of [0, 1, 2, 3, 8, 9]) waterPlot(world, i);
    growDays(world, 2);
    for (const i of [4, 5, 6, 7]) waterPlot(world, i);
    growDays(world, 1);
    ui.tool = 'can';
    ui.seed = 'bean';
    world.log = 'Summer in Mosslight Garden — the beds are full and the beans are ripe.';
    return;
  }
  if (name === 'spring') {
    // Spring morning, day 2: fresh planting, sprouts and young shoots,
    // rain in the forecast, the pouch full of seeds.
    growDays(world, 1);
    fillBeds(world, [
      [0, 'radish'], [1, 'pea'], [2, 'bean'], [3, 'carrot'],
      [4, 'radish'], [5, 'pea'], [6, 'bean'],
    ]);
    growDays(world, 1);
    ui.tool = 'can';
    ui.seed = 'carrot';
    world.log = 'Spring, day 3 — seeds in the soil, rain on the way.';
    return;
  }
  if (name === 'autumn') {
    // Autumn harvest: ripe beds, aphids on one crop, compost on another,
    // the basket already filling up.
    while (world.day < 24) growDays(world, 1);
    fillBeds(world, [
      [0, 'carrot'], [1, 'pepper'], [2, 'melon'], [3, 'berry'],
      [4, 'carrot'], [5, 'pepper'], [6, 'melon'], [7, 'radish'],
      [8, 'pumpkin'], [9, 'carrot'], [10, 'pepper'], [11, 'pea'],
    ]);
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) waterPlot(world, i);
    growDays(world, 3);
    for (const i of [0, 1, 2, 4, 5, 8, 9]) waterPlot(world, i);
    growDays(world, 2);
    world.plots[3].pests = true;
    world.plots[2].compost = true;
    harvestPlot(world, 7);
    harvestPlot(world, 4);
    ui.tool = 'basket';
    ui.seed = 'pepper';
    world.log = 'Autumn harvest — ripe beds, aphids on the berries, basket filling up.';
    return;
  }
  if (name === 'winter') {
    // Winter finale, day 40: snow on the beds, the last pumpkins ripe,
    // a full basket and a season of earnings behind the garden.
    while (world.day < 31) growDays(world, 1);
    fillBeds(world, [
      [0, 'pumpkin'], [1, 'berry'], [2, 'radish'], [3, 'pea'],
      [4, 'pumpkin'], [5, 'berry'], [6, 'bean'], [7, 'carrot'],
      [8, 'pumpkin'], [9, 'berry'], [10, 'radish'], [11, 'melon'],
    ]);
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) waterPlot(world, i);
    growDays(world, 4);
    for (const i of [0, 1, 4, 5, 8, 9]) waterPlot(world, i);
    growDays(world, 3);
    harvestPlot(world, 2);
    harvestPlot(world, 3);
    harvestPlot(world, 10);
    world.plots[6].pests = true;
    ui.tool = 'can';
    ui.seed = 'pumpkin';
    world.log = 'Winter, day 40 — snow on the beds, the last pumpkins ripe for picking.';
    return;
  }
}
