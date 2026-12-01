// Mosslight Market — boot, game loop and deterministic screenshot states.

import { drawGarden, VIEW } from './render.js';
import { drawHud } from './hud.js';
import { attachInput } from './input.js';
import { newSeason } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  state: newSeason(),
  fx: { showCan: false, pouring: false, canUntil: 0, effects: [] },
  restart() {
    game.state = newSeason();
    game.fx = { showCan: false, pouring: false, canUntil: 0, effects: [] };
  },
};

function setBed(state, i, crop, growth, moisture, fertility) {
  state.beds[i] = { crop, growth, moisture, fertility };
}

// Deterministic scenes for screenshots: real game states, rendered live.
function applyShot(name) {
  const s = game.state;
  if (name === 'cover') {
    s.day = 7;
    s.coins = 86;
    s.waterLeft = 2;
    s.seeds = { radish: 2, peas: 1, tomato: 1, pumpkin: 0 };
    s.basket = { radish: 2, peas: 1, tomato: 2, pumpkin: 0 };
    setBed(s, 0, 'radish', 0, 2, 2);       // seed
    setBed(s, 1, 'peas', 1, 3, 3);         // sprout
    setBed(s, 2, 'tomato', 2, 2, 2);       // leafy
    setBed(s, 3, 'pumpkin', 5, 3, 3);      // flowering
    setBed(s, 4, 'tomato', 5, 2, 1);       // ready
    setBed(s, 5, 'pumpkin', 7, 3, 2);      // ready
    s.selected = 2;
    s.message = 'Day 7: every stage of growth in the beds.';
    s.summary = 'Water the tomato before nightfall.';
    game.fx.showCan = true;
    game.fx.pouring = true;
  } else if (name === 'plant') {
    s.day = 2;
    s.coins = 34;
    s.waterLeft = 3;
    s.seeds = { radish: 3, peas: 2, tomato: 1, pumpkin: 1 };
    s.basket = { radish: 0, peas: 0, tomato: 0, pumpkin: 0 };
    setBed(s, 0, 'radish', 1, 2, 2);
    setBed(s, 1, null, 0, 1, 2);
    setBed(s, 2, 'peas', 0, 2, 3);
    setBed(s, 3, null, 0, 1, 2);
    setBed(s, 4, null, 0, 2, 1);
    setBed(s, 5, null, 0, 1, 2);
    s.selected = 1;
    s.message = 'Pick a seed on the left to plant bed 2.';
    s.summary = 'Radish is quick; pumpkin needs rich soil.';
  } else if (name === 'water') {
    s.day = 5;
    s.coins = 58;
    s.waterLeft = 1;
    s.seeds = { radish: 1, peas: 2, tomato: 0, pumpkin: 1 };
    s.basket = { radish: 1, peas: 0, tomato: 0, pumpkin: 0 };
    setBed(s, 0, 'tomato', 3, 0, 2);       // dry bed being watered
    setBed(s, 1, 'peas', 2, 3, 3);
    setBed(s, 2, 'radish', 2, 1, 2);
    setBed(s, 3, 'pumpkin', 4, 2, 3);
    setBed(s, 4, 'peas', 3, 2, 3);
    setBed(s, 5, null, 0, 0, 1);
    s.selected = 0;
    s.message = 'Watering the dry tomato bed — crops grow only when moist.';
    s.summary = 'Two charges used today; one left.';
    game.fx.showCan = true;
    game.fx.pouring = true;
  } else if (name === 'harvest') {
    s.day = 9;
    s.coins = 112;
    s.waterLeft = 2;
    s.seeds = { radish: 1, peas: 1, tomato: 1, pumpkin: 0 };
    s.basket = { radish: 3, peas: 2, tomato: 2, pumpkin: 1 };
    setBed(s, 0, 'tomato', 5, 2, 1);
    setBed(s, 1, 'pumpkin', 7, 3, 2);
    setBed(s, 2, 'peas', 3, 2, 3);
    setBed(s, 3, 'radish', 2, 1, 2);
    setBed(s, 4, 'tomato', 4, 2, 2);
    setBed(s, 5, 'pumpkin', 6, 3, 3);
    s.selected = 0;
    s.message = 'Ripe crops sparkle — harvest them into the basket!';
    s.summary = 'Order needs 3 tomatoes and 2 pumpkins.';
    game.fx.effects.push({ kind: 'text', text: '+1 tomato', x: 416, y: 180, born: performance.now() - 200 });
    game.fx.effects.push({ kind: 'pop', x: 416, y: 230, born: performance.now() - 200 });
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);

attachInput(canvas, game);

function frame(t) {
  if (game.fx.canUntil && t > game.fx.canUntil && !shot) {
    game.fx.showCan = false;
    game.fx.pouring = false;
    game.fx.canUntil = 0;
  }
  game.fx.effects = game.fx.effects.filter((fx) => t - fx.born < 1600);
  drawGarden(ctx, game.state, game.fx, t);
  drawHud(ctx, game.state);
  requestAnimationFrame(frame);
}

canvas.width = VIEW.w;
canvas.height = VIEW.h;
requestAnimationFrame(frame);
