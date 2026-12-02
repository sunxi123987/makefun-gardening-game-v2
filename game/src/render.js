// Mosslight Garden — render.js
// Everything the player sees, drawn from the world. One canvas, no images:
// the beds, the plants, the tools in hand, the seed pouch, the harvest
// basket, the weather and the season calendar are all drawn here. It reads
// the world and the UI state and never changes either.

import { CROPS, SEASONS, PALETTE, seasonMultiplier, cropById } from './config.js';
import { seasonOf, seasonNameOf, dayInSeason, isRipe, growthFraction } from './world.js';
import { weatherForDay } from './weather.js';
import {
  W, H, TOP_BAR, BOTTOM_BAR, BEDS, BEDS_W, BEDS_H, PANEL, TOOLS, WEATHER,
  SEEDS, HARVEST, ACTIONS, TOOL_NAMES, toolRect, plotRect, seedRowRect,
  wellButtonRect, endDayButtonRect, calendarRect,
} from './layout.js';
import { drawPlant } from './plants.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 600} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawWateringCan(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color || '#4aa3df';
  ctx.strokeStyle = '#2f6fb2';
  ctx.lineWidth = 2.5;
  // body
  roundRect(ctx, -16, -12, 32, 24, 6);
  ctx.fill();
  ctx.stroke();
  // spout
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, -18);
  ctx.lineTo(34, -12);
  ctx.lineTo(16, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // rose head
  ctx.beginPath();
  ctx.arc(34, -16, 5, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.beginPath();
  ctx.arc(-2, -12, 12, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBasket(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b07a3e';
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-18, -4);
  ctx.lineTo(18, -4);
  ctx.lineTo(13, 14);
  ctx.lineTo(-13, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -4, 13, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e4574f';
  ctx.beginPath();
  ctx.arc(-8, -6, 5, 0, Math.PI * 2);
  ctx.arc(6, -8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTrowel(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.6);
  ctx.fillStyle = '#8a8f96';
  ctx.strokeStyle = '#5a5f66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.quadraticCurveTo(12, -6, 8, 8);
  ctx.quadraticCurveTo(4, 16, 0, 18);
  ctx.quadraticCurveTo(-4, 16, -8, 8);
  ctx.quadraticCurveTo(-12, -6, 0, -18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-3, 16, 6, 14);
  ctx.restore();
}

export function render(ctx, world, ui, fx) {
  const season = SEASONS[seasonOf(world.day)];
  const weather = weatherForDay(world.forecast, world.day - 1);

  // Sky and grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, TOP_BAR.h, W, H - TOP_BAR.h - BOTTOM_BAR.h);

  drawTopBar(ctx, world, season, weather);
  drawBeds(ctx, world, ui, season);
  drawPanel(ctx, world, ui, season, weather);
  drawBottomBar(ctx, world, ui);
  drawFx(ctx, fx);
  if (world.over) drawGameOver(ctx, world);
  if (ui.showHelp) drawHelp(ctx);
}

function drawTopBar(ctx, world, season, weather) {
  ctx.fillStyle = PALETTE.bar;
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOP_BAR.h - 3, W, 3);

  text(ctx, '🌿 Mosslight Garden', 18, 26, 26, PALETTE.ink, 800);
  text(ctx, '🪙', 330, 26, 22, PALETTE.ink);
  text(ctx, `${world.coins} coins`, 358, 26, 22, '#8a6d1f', 800);
  text(ctx, `earned $${world.earned}`, 500, 27, 15, PALETTE.softInk, 600);
  text(ctx, `${weather.icon} ${weather.label}`, 640, 26, 18, PALETTE.ink, 700);

  // Season calendar: season name + one cell per day of the season.
  text(ctx, `${season.icon} ${season.name}`, 790, 20, 19, PALETTE.ink, 800);
  text(ctx, `Day ${dayInSeason(world.day)}/10`, 790, 44, 14, PALETTE.softInk, 600);
  const cal = calendarRect();
  for (let i = 0; i < 10; i += 1) {
    const x = cal.x + i * 27;
    const today = i + 1 === dayInSeason(world.day);
    const past = i + 1 < dayInSeason(world.day);
    ctx.fillStyle = today ? PALETTE.gold : past ? '#c9b98f' : '#ffffff';
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, cal.y, 24, 24, 6);
    ctx.fill();
    ctx.stroke();
    text(ctx, `${i + 1}`, x + 12, cal.y + 13, 13, today ? '#5a3d00' : PALETTE.ink, 800, 'center');
  }
}

function drawBeds(ctx, world, ui, season) {
  ctx.fillStyle = 'rgba(255,248,231,0.55)';
  roundRect(ctx, BEDS.x - 8, BEDS.y - 8, BEDS_W + 16, BEDS_H + 16, 14);
  ctx.fill();
  for (let i = 0; i < world.plots.length; i += 1) {
    drawPlot(ctx, world, ui, season, i, plotRect(i));
  }
}

function drawPlot(ctx, world, ui, season, index, r) {
  const plot = world.plots[index];
  const hover = ui.hoverPlot === index;
  const ripe = isRipe(plot);

  // Soil, darker and wetter with moisture; gold rim when ripe.
  const wet = plot.moisture > 0;
  ctx.fillStyle = ripe ? '#8a5a28' : wet ? '#6b4423' : season.soil;
  ctx.strokeStyle = ripe ? PALETTE.gold : hover ? '#ffffff' : 'rgba(0,0,0,0.25)';
  ctx.lineWidth = ripe ? 4 : hover ? 3 : 2;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (const fy of [r.y + 52, r.y + 96, r.y + 128]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, fy);
    ctx.lineTo(r.x + r.w - 14, fy);
    ctx.stroke();
  }

  // Moisture drops, top-left; compost dots, top-right.
  for (let d = 0; d < 3; d += 1) {
    ctx.fillStyle = d < plot.moisture ? '#5db7e8' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(r.x + 18 + d * 16, r.y + 16, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.compost) {
    text(ctx, '🌱 compost', r.x + r.w - 10, r.y + 16, 12, '#d8f0c0', 700, 'right');
  }

  if (!plot.crop) {
    text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2, 15, 'rgba(255,255,255,0.55)', 600, 'center');
    text(ctx, 'click to plant', r.x + r.w / 2, r.y + r.h / 2 + 22, 12, 'rgba(255,255,255,0.4)', 600, 'center');
    return;
  }

  const crop = cropById(plot.crop);
  const frac = growthFraction(plot);
  const stage = Math.min(4, Math.floor(frac * 5));
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 52;
  if (ripe) {
    ctx.save();
    ctx.strokeStyle = 'rgba(242,183,5,0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 10);
    ctx.stroke();
    ctx.restore();
  }
  drawPlant(ctx, crop, stage, cx, baseY, 92, plot.wilted);

  // Pests and wilt share one line so the labels never collide.
  if (plot.pests) {
    ctx.fillStyle = '#222';
    for (const [dx, dy] of [[-18, -58], [14, -70], [4, -46]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.pests && plot.wilted) {
    text(ctx, '🐛 aphids! 💧 wilted', cx, r.y + 34, 13, '#ffd2d2', 800, 'center');
  } else if (plot.pests) {
    text(ctx, '🐛 aphids!', cx, r.y + 34, 13, '#ffd2d2', 800, 'center');
  } else if (plot.wilted) {
    text(ctx, '💧 wilted — water me', cx, r.y + 34, 13, '#ffe9a8', 800, 'center');
  }

  // Name on the left, price tag on the right, growth bar below.
  text(ctx, crop.name, r.x + 12, r.y + r.h - 30, 15, '#fff8e7', 700);
  if (ripe) {
    const price = crop.sell * seasonMultiplier(crop, season.name);
    text(ctx, `ripe! $${price}`, r.x + r.w - 10, r.y + r.h - 30, 13, PALETTE.gold, 800, 'right');
  }
  const barW = r.w - 36;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, r.x + 18, r.y + r.h - 18, barW, 9, 4);
  ctx.fill();
  ctx.fillStyle = ripe ? PALETTE.gold : '#7bc043';
  roundRect(ctx, r.x + 18, r.y + r.h - 18, Math.max(9, barW * frac), 9, 4);
  ctx.fill();
}

function drawPanel(ctx, world, ui, season, weather) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fill();
  ctx.stroke();

  drawTools(ctx, world, ui);
  drawWeather(ctx, world, weather);
  drawSeeds(ctx, world, ui, season);
  drawHarvest(ctx, world);
  drawActions(ctx, world, ui);
}

function drawTools(ctx, world, ui) {
  const labels = ['Watering Can', 'Trowel', 'Harvest Basket'];
  const hints = [`${world.canCharges}/8 splashes`, 'pests · compost $3', 'click a ripe crop'];
  TOOL_NAMES.forEach((tool, i) => {
    const r = toolRect(i);
    const active = ui.tool === tool;
    ctx.fillStyle = active ? '#dcefe0' : '#ffffff';
    ctx.strokeStyle = active ? PALETTE.green : PALETTE.panelEdge;
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.stroke();
    const cx = r.x + r.w / 2;
    if (tool === 'can') drawWateringCan(ctx, cx, r.y + 26, 1.0);
    if (tool === 'trowel') drawTrowel(ctx, cx, r.y + 26, 1.0);
    if (tool === 'basket') drawBasket(ctx, cx, r.y + 26, 1.0);
    text(ctx, labels[i], cx, r.y + 56, 13, PALETTE.ink, 800, 'center');
    text(ctx, hints[i], cx, r.y + 70, 10, PALETTE.softInk, 600, 'center');
  });
}

function drawWeather(ctx, world, weather) {
  const r = WEATHER;
  text(ctx, 'Weather', r.x, r.y + 8, 13, PALETTE.softInk, 800);
  const days = [0, 1, 2];
  days.forEach((off, i) => {
    const w = weatherForDay(world.forecast, world.day - 1 + off);
    const x = r.x + 90 + i * 92;
    text(ctx, `${w.icon} ${off === 0 ? 'Today' : off === 1 ? 'Tomorrow' : 'In 2 days'}`, x, r.y + 8, 13, off === 0 ? PALETTE.ink : PALETTE.softInk, 800);
    text(ctx, w.label, x, r.y + 28, 12, PALETTE.softInk, 600);
  });
}

function drawSeeds(ctx, world, ui, season) {
  const r = SEEDS;
  text(ctx, 'Seed Pouch — click a seed, then a bed  (B buys one)', r.x, r.y - 2, 14, PALETTE.ink, 800);
  CROPS.forEach((crop, i) => {
    const row = seedRowRect(i);
    const selected = ui.seed === crop.id;
    const mult = seasonMultiplier(crop, season.name);
    const count = world.seeds[crop.id] || 0;
    if (selected) {
      ctx.fillStyle = '#dcefe0';
      ctx.strokeStyle = PALETTE.green;
      ctx.lineWidth = 2;
      roundRect(ctx, row.x, row.y + 2, row.w, row.h - 4, 8);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(row.x + 14, row.y + 18, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${i + 1}. ${crop.name}`, row.x + 28, row.y + 13, 14, PALETTE.ink, 700);
    const deal = mult > 1 ? `sells $${crop.sell} ×${mult}${crop.star ? '★' : ''}` : `sells $${crop.sell}`;
    text(ctx, `${crop.days}d · seed $${crop.seed} · ${deal}${crop.regrow ? ' · regrows' : ''}`, row.x + 28, row.y + 29, 11, PALETTE.softInk, 600);
    text(ctx, count > 0 ? `×${count}` : '×0', row.x + row.w - 10, row.y + 18, 15, count > 0 ? PALETTE.ink : PALETTE.red, 800, 'right');
  });
}

function drawHarvest(ctx, world) {
  const r = HARVEST;
  const items = Object.entries(world.harvest).filter(([, n]) => n > 0);
  text(ctx, `🧺 Harvest basket — ${world.picked} picked`, r.x, r.y + 6, 14, PALETTE.ink, 800);
  if (items.length === 0) {
    text(ctx, 'Nothing picked yet — ripe crops glow gold.', r.x, r.y + 28, 12, PALETTE.softInk, 600);
    return;
  }
  let x = r.x;
  for (const [id, n] of items) {
    const crop = cropById(id);
    const label = `${crop.name} ×${n}`;
    const w = 12 + label.length * 6.4;
    ctx.fillStyle = '#f3e6c8';
    roundRect(ctx, x, r.y + 16, w, 24, 8);
    ctx.fill();
    text(ctx, label, x + 6, r.y + 28, 12, PALETTE.ink, 700);
    x += w + 6;
    if (x > r.x + r.w - 60) break;
  }
}

function drawActions(ctx, world, ui) {
  const well = wellButtonRect();
  const end = endDayButtonRect();
  ctx.fillStyle = '#dceefb';
  ctx.strokeStyle = '#7ab5d9';
  ctx.lineWidth = 2;
  roundRect(ctx, well.x, well.y, well.w, well.h, 10);
  ctx.fill();
  ctx.stroke();
  text(ctx, '💧 Well', well.x + well.w / 2, well.y + 22, 16, '#2f6fb2', 800, 'center');
  text(ctx, 'refill the can', well.x + well.w / 2, well.y + 44, 11, PALETTE.softInk, 600, 'center');
  ctx.fillStyle = world.over ? '#9a9a9a' : PALETTE.green;
  ctx.strokeStyle = world.over ? '#777' : '#2f6b2f';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  ctx.stroke();
  text(ctx, '🌙 End Day (Space)', end.x + end.w / 2, end.y + 22, 16, '#ffffff', 800, 'center');
  text(ctx, world.over ? 'garden finished' : `day ${world.day} of ${40}`, end.x + end.w / 2, end.y + 44, 11, 'rgba(255,255,255,0.85)', 600, 'center');
}

function drawBottomBar(ctx, world, ui) {
  ctx.fillStyle = 'rgba(40,32,18,0.88)';
  ctx.fillRect(BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.w, BOTTOM_BAR.h);
  text(ctx, world.log, 18, BOTTOM_BAR.y + 22, 15, '#fff3d0', 600);
  text(ctx, 'Keys: 1–8 pick a seed · W can · T trowel · H basket · B buy a seed · Space end the day · R restart · ? help', 18, BOTTOM_BAR.y + 50, 13, '#c9b98f', 600);
}

function drawFx(ctx, fx) {
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of fx.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    text(ctx, f.label, f.x, f.y, 18, '#fff3d0', 800, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(30,24,12,0.55)';
  ctx.fillRect(0, 0, W, H);
  const w = 560;
  const h = 300;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  text(ctx, '🌻 The 40 days are done!', x + w / 2, y + 52, 28, PALETTE.ink, 800, 'center');
  text(ctx, `${world.picked} crops picked · $${world.earned} earned`, x + w / 2, y + 108, 20, '#8a6d1f', 800, 'center');
  const grade = world.earned >= 500 ? 'Master Gardener!' : world.earned >= 300 ? 'Fine Gardener!' : world.earned >= 150 ? 'Keen Gardener!' : 'Sprouting Gardener!';
  text(ctx, grade, x + w / 2, y + 152, 20, PALETTE.green, 800, 'center');
  text(ctx, 'Press R to plant a new garden', x + w / 2, y + 210, 16, PALETTE.softInk, 600, 'center');
  text(ctx, 'Season bonuses, rain and compost are the way to real money.', x + w / 2, y + 244, 13, PALETTE.softInk, 600, 'center');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(30,24,12,0.55)';
  ctx.fillRect(0, 0, W, H);
  const w = 640;
  const h = 380;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  text(ctx, 'How to play Mosslight Garden', x + w / 2, y + 44, 24, PALETTE.ink, 800, 'center');
  const lines = [
    'Pick a seed (1–8), then click an empty bed to plant it.',
    'Water with the can (W): wet soil grows twice as fast.',
    'Dry soil two days in a row wilts a crop — water it to revive it.',
    'Rain waters every bed for free. Heatwaves bake them dry.',
    'Aphids halve growth and yield — clear them with the trowel (T).',
    'The trowel also digs in compost ($3) for half again at sale.',
    'Ripe crops glow gold — pick them with the basket (H).',
    'Each season pays double for two crops, triple for its star crop.',
    'Pea Vine and Moon Melon regrow once after picking.',
    '40 days, four seasons. End the day with Space.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 36, y + 92 + i * 27, 15, PALETTE.ink, 600));
  text(ctx, 'Press ? or click anywhere to close', x + w / 2, y + h - 28, 13, PALETTE.softInk, 600, 'center');
}
