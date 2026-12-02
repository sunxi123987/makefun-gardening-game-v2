// Mosslight Garden — world.js
// The rules of the garden, and nothing else. A plot holds one crop, its
// growth, its soil moisture (0..3, kept between days), compost and pests.
// The world never draws and never reads the mouse; input.js calls these
// functions and render.js draws the result.

import {
  CROPS, DAYS_PER_SEASON, SEASON_COUNT, TOTAL_DAYS, START_COINS,
  CAN_CHARGES, COMPOST_COST, COMPOST_BONUS, PLOT_COUNT,
  cropById, seasonMultiplier,
} from './config.js';
import { buildForecast, weatherForDay, moistureAfterDay } from './weather.js';
import { makeRng, rangeInt } from './random.js';

export { PLOT_COUNT };

export function newPlot() {
  return {
    crop: null,      // crop id or null when the bed is empty
    growth: 0,       // watered-days of growth banked so far
    moisture: 0,     // 0..3 drops of water held in the soil
    dryDays: 0,      // days in a row the soil ended dry
    wilted: false,   // true until watered again
    compost: false,  // +50% sale price, spent at harvest
    pests: false,    // aphids: half growth, half yield until cleared
    harvested: 0,    // times this planting has been picked
  };
}

export function newWorld(seed) {
  const world = {
    seed,
    day: 1,                       // 1..40
    coins: START_COINS,
    earned: 0,
    canCharges: CAN_CHARGES,
    seeds: {},                    // crop id -> seeds in the pouch
    harvest: {},                  // crop id -> crops picked
    plots: Array.from({ length: PLOT_COUNT }, () => newPlot()),
    forecast: buildForecast(seed),
    log: 'Welcome to Mosslight Garden — plant something!',
    over: false,
    picked: 0,                    // total crops harvested
  };
  for (const crop of CROPS) world.seeds[crop.id] = 0;
  world.seeds.radish = 3;
  world.seeds.pea = 2;
  world.seeds.bean = 2;
  world.seeds.carrot = 1;
  world.seeds.pepper = 1;
  return world;
}

export function seasonOf(day) {
  return Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonNameOf(day) {
  return ['Spring', 'Summer', 'Autumn', 'Winter'][seasonOf(day)];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function plotAt(world, index) {
  return world.plots[index];
}

export function isRipe(plot) {
  if (!plot.crop) return false;
  return plot.growth >= cropById(plot.crop).days;
}

export function growthFraction(plot) {
  if (!plot.crop) return 0;
  return Math.min(1, plot.growth / cropById(plot.crop).days);
}

// Plant the picked seed in an empty bed. Returns a message for the log.
export function plantSeed(world, index, cropId) {
  const plot = world.plots[index];
  if (plot.crop) return 'That bed is already planted.';
  if ((world.seeds[cropId] || 0) <= 0) return `No ${cropById(cropId).name} seeds left — press B to buy one.`;
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.moisture = 1;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.compost = false;
  plot.pests = false;
  plot.harvested = 0;
  return `Planted ${cropById(cropId).name}. Keep it watered!`;
}

// Water a bed: +2 moisture (max 3), revives a wilted crop. Costs one charge.
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (world.canCharges <= 0) return 'The can is empty — click the Well to refill.';
  if (!plot.crop) return 'Nothing grows here yet — plant a seed first.';
  world.canCharges -= 1;
  plot.moisture = Math.min(3, plot.moisture + 2);
  if (plot.wilted) {
    plot.wilted = false;
    plot.dryDays = 0;
    return 'Watered — the wilted crop perks back up!';
  }
  return 'Watered. Wet soil grows twice as fast.';
}

// The trowel: clear aphids, or dig compost into a planted bed ($3).
export function useTrowel(world, index) {
  const plot = world.plots[index];
  if (!plot.crop) return 'The trowel works on planted beds.';
  if (plot.pests) {
    plot.pests = false;
    return 'Aphids cleared — the crop can breathe again.';
  }
  if (plot.compost) return 'This bed already has compost.';
  if (world.coins < COMPOST_COST) return `Compost costs $${COMPOST_COST} — not enough coins.`;
  world.coins -= COMPOST_COST;
  plot.compost = true;
  return 'Compost dug in — this harvest will pay half again.';
}

// Pick a ripe crop. Regrow crops stay in the bed at half growth for a
// second picking; the rest leave the bed empty.
export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot.crop) return 'Nothing to pick here.';
  if (!isRipe(plot)) return 'Not ripe yet — give it another day or two.';
  const crop = cropById(plot.crop);
  let price = crop.sell * seasonMultiplier(crop, seasonNameOf(world.day));
  if (plot.compost) price = Math.round(price * COMPOST_BONUS);
  if (plot.pests) price = Math.max(1, Math.round(price / 2));
  world.coins += price;
  world.earned += price;
  world.picked += 1;
  world.harvest[crop.id] = (world.harvest[crop.id] || 0) + 1;
  plot.harvested += 1;
  const label = `${crop.name} sold for $${price}`;
  if (crop.regrow && plot.harvested === 1) {
    plot.growth = Math.floor(crop.days / 2);
    plot.compost = false;
    plot.pests = false;
    return `${label} — it regrows, one more picking coming!`;
  }
  const was = crop.name;
  Object.assign(plot, newPlot());
  return `${label} — ${was} bed is empty again.`;
}

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (world.coins < crop.seed) return `A ${crop.name} seed costs $${crop.seed}.`;
  world.coins -= crop.seed;
  world.seeds[cropId] += 1;
  return `Bought a ${crop.name} seed for $${crop.seed}.`;
}

export function refillCan(world) {
  if (world.canCharges >= CAN_CHARGES) return 'The can is already full.';
  world.canCharges = CAN_CHARGES;
  return 'Can refilled at the well — 8 splashes ready.';
}

// One day passes: crops grow, soil dries or soaks, pests may arrive, the
// can refills at the well overnight. Returns a short summary for the log.
export function endDay(world) {
  if (world.over) return 'The season is over — press R for a new garden.';
  const weather = weatherForDay(world.forecast, world.day - 1);
  let grew = 0;
  let ripened = 0;
  let wilted = 0;
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    const wasRipe = isRipe(plot);
    plot.moisture = moistureAfterDay(weather, plot.moisture);
    if (plot.moisture === 0) {
      plot.dryDays += 1;
      // A ripe crop is done growing, so dry soil cannot wilt it.
      if (plot.dryDays >= 2 && !plot.wilted && !isRipe(plot)) {
        plot.wilted = true;
        wilted += 1;
      }
    } else {
      plot.dryDays = 0;
    }
    if (!plot.wilted) {
      let gain = plot.moisture > 0 ? 2 : 1;
      if (weather.key === 'rain') gain += 1;
      if (plot.pests) gain = Math.max(0, Math.floor(gain / 2));
      if (gain > 0) {
        plot.growth = Math.min(cropById(plot.crop).days, plot.growth + gain);
        grew += 1;
      }
    }
    if (!wasRipe && isRipe(plot)) ripened += 1;
  }
  // Aphids drift in overnight: at most two beds, never the same bed twice.
  const rng = makeRng(world.seed * 101 + world.day * 17);
  const growing = world.plots.map((p, i) => (p.crop && !p.pests ? i : -1)).filter((i) => i >= 0);
  let pests = 0;
  if (growing.length > 0 && rng() < 0.45) {
    const at = growing[rangeInt(rng, 0, growing.length - 1)];
    world.plots[at].pests = true;
    pests = 1;
  }
  world.canCharges = CAN_CHARGES;
  world.day += 1;
  if (world.day > TOTAL_DAYS) {
    world.over = true;
    world.day = TOTAL_DAYS;
    return `Final harvest! ${world.picked} crops picked, $${world.earned} earned.`;
  }
  const parts = [`Day ${world.day} — ${weather.label} today`];
  if (grew) parts.push(`${grew} crops grew`);
  if (ripened) parts.push(`${ripened} ripened`);
  if (wilted) parts.push(`${wilted} wilted — water them!`);
  if (pests) parts.push('aphids appeared — trowel them off');
  return parts.join(' · ');
}
