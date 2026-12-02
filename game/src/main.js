// Mosslight Garden — main.js
// Boot and the frame loop. It wires the canvas to the world, the input and
// the renderer, keeps the little sounds and particles, runs the scripted
// self-test (?autotest=1) and applies the deterministic screenshot scenes
// (?shot=<name>). No game rule lives here — those are in world.js.

import { newWorld, plantSeed, waterPlot, endDay, harvestPlot, isRipe, buySeed } from './world.js';
import { newUi, clickAt, hoverAt, keyDown } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { W, H } from './layout.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const world = newWorld(seed);
const ui = newUi();
const fx = { particles: [], floaters: [] };

function burst(rect, color) {
  for (let i = 0; i < 14; i += 1) {
    fx.particles.push({
      x: rect.x + rect.w / 2 + (Math.random() - 0.5) * 80,
      y: rect.y + rect.h / 2 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 2.4,
      vy: -Math.random() * 2.2 - 0.5,
      r: 2 + Math.random() * 3,
      color,
      life: 40,
      maxLife: 40,
    });
  }
}

function drops(rect) {
  for (let i = 0; i < 10; i += 1) {
    fx.particles.push({
      x: rect.x + 30 + Math.random() * (rect.w - 60),
      y: rect.y + 20,
      vx: 0,
      vy: 2 + Math.random() * 2,
      r: 3,
      color: '#5db7e8',
      life: 30,
      maxLife: 30,
    });
  }
}

function float(rect, label) {
  fx.floaters.push({
    x: rect.x + rect.w / 2,
    y: rect.y + 30,
    label,
    life: 50,
    maxLife: 50,
  });
}

const fxApi = { burst, drops, float };

// Tiny sounds, made with the Web Audio API — no audio files to load.
const sounds = (() => {
  let audio = null;
  function ensure() {
    if (!audio) {
      try {
        audio = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        audio = null;
      }
    }
    return audio;
  }
  function blip(freq, dur, type, vol) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol || 0.08, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Sound is garnish; a silent garden still plays.
    }
  }
  return {
    click: () => blip(660, 0.06, 'triangle', 0.05),
    plant: () => blip(420, 0.12, 'sine', 0.08),
    water: () => { blip(880, 0.08, 'sine', 0.05); setTimeout(() => blip(700, 0.1, 'sine', 0.05), 70); },
    harvest: () => { blip(523, 0.1, 'triangle', 0.08); setTimeout(() => blip(784, 0.14, 'triangle', 0.08), 90); },
    clear: () => blip(300, 0.12, 'square', 0.04),
    day: () => { blip(392, 0.15, 'sine', 0.06); setTimeout(() => blip(523, 0.2, 'sine', 0.06), 120); },
  };
})();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  clickAt(world, ui, fxApi, sounds, p.x, p.y);
});
canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  hoverAt(ui, p.x, p.y);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  keyDown(world, ui, fxApi, sounds, event.key);
});

// Debug handle for play-testing in the browser console.
window.__mosslight = { world, ui };
const shot = params.get('shot');
if (shot) applyShot(world, ui, shot);

function tick() {
  for (const p of fx.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06;
    p.life -= 1;
  }
  fx.particles = fx.particles.filter((p) => p.life > 0);
  for (const f of fx.floaters) {
    f.y -= 1;
    f.life -= 1;
  }
  fx.floaters = fx.floaters.filter((f) => f.life > 0);
  render(ctx, world, ui, fx);
  requestAnimationFrame(tick);
}
render(ctx, world, ui, fx);
requestAnimationFrame(tick);

// Self-test: play a whole little game through the real rules and report.
// ?autotest=1 writes #test-result for the screenshot driver to read.
if (params.get('autotest') === '1') {
  const result = runSelfTest();
  const el = document.getElementById('test-result');
  if (el) el.textContent = JSON.stringify(result);
}

function runSelfTest() {
  const steps = [];
  try {
    const w = newWorld(7);
    const check = (name, ok) => steps.push(`${name}:${ok ? 'ok' : 'FAIL'}`);
    plantSeed(w, 0, 'radish');
    check('plant', w.plots[0].crop === 'radish' && w.seeds.radish === 2);
    waterPlot(w, 0);
    check('water', w.plots[0].moisture === 3);
    plantSeed(w, 1, 'pea');
    plantSeed(w, 2, 'bean');
    endDay(w);
    check('endDay', w.day === 2);
    check('growth', w.plots[0].growth > 0);
    endDay(w);
    check('ripe', isRipe(w.plots[0]));
    const before = w.coins;
    harvestPlot(w, 0);
    check('harvest', w.coins > before && w.plots[0].crop === null);
    buySeed(w, 'carrot');
    check('buy', w.seeds.carrot === 2);
    let days = 0;
    while (!w.over && days < 45) {
      endDay(w);
      days += 1;
    }
    check('finish', w.over && w.day === 40);
    const failed = steps.filter((s) => s.endsWith('FAIL'));
    return { pass: failed.length === 0, steps, coins: w.coins, earned: w.earned, picked: w.picked };
  } catch (err) {
    return { pass: false, steps, error: String(err) };
  }
}
