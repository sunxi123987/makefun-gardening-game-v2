// Mosslight Garden — input.js
// Mouse and keyboard, mapped to moves on the world. Clicks land on a bed,
// a tool, a seed row, the well or the end-day button; keys do the same.
// This file changes the world and the UI state, and draws nothing.

import { CROPS } from './config.js';
import {
  plantSeed, waterPlot, useTrowel, harvestPlot, buySeed, refillCan, endDay,
  newWorld, isRipe,
} from './world.js';
import {
  TOOLS, SEEDS, plotRect, seedRowRect, toolRect, wellButtonRect,
  endDayButtonRect, pointIn, TOOL_NAMES,
} from './layout.js';

export function newUi() {
  return {
    tool: 'can',          // 'can' | 'trowel' | 'basket'
    seed: 'radish',       // picked seed id
    hoverPlot: -1,        // plot under the mouse, -1 when none
    showHelp: false,
  };
}

function applyToPlot(world, ui, index, fx, sounds) {
  const plot = world.plots[index];
  if (ui.tool === 'can') {
    if (!plot.crop) {
      world.log = plantSeed(world, index, ui.seed);
      if (plot.crop) {
        sounds.plant();
        fx.burst(plotRect(index), '#7bc043');
      }
    } else {
      const before = world.canCharges;
      world.log = waterPlot(world, index);
      if (world.canCharges < before) {
        sounds.water();
        fx.drops(plotRect(index));
      }
    }
    return;
  }
  if (ui.tool === 'trowel') {
    const before = plot.pests;
    world.log = useTrowel(world, index);
    if (before && !plot.pests) sounds.clear();
    else if (plot.compost) sounds.plant();
    return;
  }
  // basket
  if (!plot.crop) {
    world.log = 'Nothing to pick here.';
    return;
  }
  if (!isRipe(plot)) {
    world.log = 'Not ripe yet — the gold glow means ready.';
    return;
  }
  world.log = harvestPlot(world, index);
  sounds.harvest();
  fx.burst(plotRect(index), '#f2b705');
  const price = world.log.match(/\$\d+/);
  fx.float(plotRect(index), price ? price[0] : 'picked');
}

export function clickAt(world, ui, fx, sounds, x, y) {
  if (ui.showHelp) {
    ui.showHelp = false;
    return;
  }
  // Tools.
  for (let i = 0; i < TOOL_NAMES.length; i += 1) {
    if (pointIn(toolRect(i), x, y)) {
      ui.tool = TOOL_NAMES[i];
      sounds.click();
      return;
    }
  }
  // Seed rows.
  for (let i = 0; i < CROPS.length; i += 1) {
    if (pointIn(seedRowRect(i), x, y)) {
      ui.seed = CROPS[i].id;
      ui.tool = 'can';
      sounds.click();
      return;
    }
  }
  // Well and end-day buttons.
  if (pointIn(wellButtonRect(), x, y)) {
    world.log = refillCan(world);
    sounds.water();
    return;
  }
  if (pointIn(endDayButtonRect(), x, y)) {
    world.log = endDay(world);
    sounds.day();
    return;
  }
  // Beds.
  for (let i = 0; i < world.plots.length; i += 1) {
    if (pointIn(plotRect(i), x, y)) {
      applyToPlot(world, ui, i, fx, sounds);
      return;
    }
  }
}

export function hoverAt(ui, x, y) {
  ui.hoverPlot = -1;
  for (let i = 0; i < 12; i += 1) {
    if (pointIn(plotRect(i), x, y)) {
      ui.hoverPlot = i;
      return;
    }
  }
}

export function keyDown(world, ui, fx, sounds, key) {
  const k = key.toLowerCase();
  if (k === '?') {
    ui.showHelp = !ui.showHelp;
    return;
  }
  if (ui.showHelp) {
    ui.showHelp = false;
    return;
  }
  if (k >= '1' && k <= '8') {
    ui.seed = CROPS[Number(k) - 1].id;
    ui.tool = 'can';
    sounds.click();
    return;
  }
  if (k === 'w') { ui.tool = 'can'; sounds.click(); return; }
  if (k === 't') { ui.tool = 'trowel'; sounds.click(); return; }
  if (k === 'h') { ui.tool = 'basket'; sounds.click(); return; }
  if (k === 'b') {
    world.log = buySeed(world, ui.seed);
    sounds.click();
    return;
  }
  if (k === ' ') {
    world.log = endDay(world);
    sounds.day();
    return;
  }
  if (k === 'r') {
    const seed = world.seed;
    Object.assign(world, newWorld(seed));
    Object.assign(ui, newUi());
    world.log = 'A fresh garden — same sky, new soil.';
  }
}
