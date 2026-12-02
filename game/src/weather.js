// Mosslight Garden — weather.js
// The 40-day forecast is rolled once from the seed, so a screenshot scene
// and a real playthrough see the same sky. Winter days may snow; summer
// days may bake. Rain is the gardener's friend: it waters every bed free.

import { makeRng, pickFrom } from './random.js';
import { TOTAL_DAYS, WEATHER } from './config.js';

const SUMMER_POOL = ['sunny', 'sunny', 'sunny', 'cloudy', 'rain', 'heatwave', 'heatwave'];
const SPRING_POOL = ['sunny', 'sunny', 'cloudy', 'cloudy', 'rain', 'rain'];
const AUTUMN_POOL = ['sunny', 'cloudy', 'cloudy', 'rain', 'rain', 'sunny'];
const WINTER_POOL = ['cloudy', 'cloudy', 'snow', 'snow', 'sunny', 'rain'];

function poolForSeason(seasonIndex) {
  return [SPRING_POOL, SUMMER_POOL, AUTUMN_POOL, WINTER_POOL][seasonIndex] || SPRING_POOL;
}

// Roll the whole forecast up front: one entry per day, 'sunny' | 'rain' ...
export function buildForecast(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const days = [];
  for (let day = 0; day < TOTAL_DAYS; day += 1) {
    const seasonIndex = Math.floor(day / 10);
    days.push(pickFrom(rng, poolForSeason(seasonIndex)));
  }
  return days;
}

export function weatherForDay(forecast, dayIndex) {
  const key = forecast[Math.min(dayIndex, forecast.length - 1)];
  return { key, ...WEATHER[key] };
}

// Rain and snow leave the beds wet; sun and heat dry them out. Returns the
// moisture a plot ends the day with (0..3).
export function moistureAfterDay(weather, moisture) {
  if (weather.key === 'rain') return 3;
  if (weather.key === 'snow') return Math.min(3, moisture + 1);
  return Math.max(0, moisture + weather.moisture);
}
