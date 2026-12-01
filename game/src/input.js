// Mosslight Market — mouse and keyboard input.

import { CROP_ORDER } from './config.js';
import { bedRect } from './render.js';
import { buttons } from './hud.js';
import { buySeed, deliverOrder, endDay, harvestBed, isReady, plantSeed, sellBasket, waterBed } from './state.js';

function hit(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, game) {
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    handleClick(game, x, y);
  });
  window.addEventListener('keydown', (ev) => {
    handleKey(game, ev);
  });
}

function handleClick(game, x, y) {
  const state = game.state;
  for (let i = 0; i < 6; i++) {
    if (hit(x, y, bedRect(i))) {
      if (i === state.selected && isReady(state.beds[i])) {
        doHarvest(game);
      } else {
        state.selected = i;
        game.fx.showCan = false;
        state.message = 'Bed ' + (i + 1) + ' selected.';
      }
      return;
    }
  }
  for (const b of buttons) {
    if (!hit(x, y, b)) continue;
    if (!b.enabled) return;
    runButton(game, b.id);
    return;
  }
}

function runButton(game, id) {
  const state = game.state;
  if (id.startsWith('plant:')) {
    doPlant(game, id.slice(6));
  } else if (id.startsWith('buy:')) {
    state.message = buySeed(state, id.slice(4));
  } else if (id === 'water') {
    doWater(game);
  } else if (id === 'harvest') {
    doHarvest(game);
  } else if (id === 'sell') {
    state.message = sellBasket(state);
  } else if (id === 'deliver') {
    state.message = deliverOrder(state);
  } else if (id === 'endday') {
    doEndDay(game);
  } else if (id === 'restart') {
    game.restart();
  }
}

function doPlant(game, cropId) {
  const state = game.state;
  const before = state.beds[state.selected].crop;
  state.message = plantSeed(state, state.selected, cropId);
  if (!before && state.beds[state.selected].crop) {
    const r = bedRect(state.selected);
    game.fx.effects.push({ kind: 'pop', x: r.x + r.w / 2, y: r.y + 120, born: performance.now() });
  }
}

function doWater(game) {
  const state = game.state;
  const before = state.waterLeft;
  state.message = waterBed(state, state.selected);
  if (state.waterLeft < before) {
    game.fx.showCan = true;
    game.fx.pouring = true;
    game.fx.canUntil = performance.now() + 1400;
    const r = bedRect(state.selected);
    game.fx.effects.push({ kind: 'text', text: 'watered', x: r.x + r.w / 2, y: r.y + 60, born: performance.now(), color: '#4a90b8' });
  }
}

function doHarvest(game) {
  const state = game.state;
  const bed = state.beds[state.selected];
  const wasReady = isReady(bed);
  const cropId = bed.crop;
  state.message = harvestBed(state, state.selected);
  if (wasReady && cropId) {
    const r = bedRect(state.selected);
    game.fx.effects.push({ kind: 'pop', x: r.x + r.w / 2, y: r.y + 110, born: performance.now() });
    game.fx.effects.push({ kind: 'text', text: '+1 ' + cropId, x: r.x + r.w / 2, y: r.y + 70, born: performance.now() });
  }
}

function doEndDay(game) {
  const state = game.state;
  state.message = endDay(state);
  game.fx.showCan = false;
}

function handleKey(game, ev) {
  const state = game.state;
  const key = ev.key.toLowerCase();
  if (key >= '1' && key <= '4') {
    doPlant(game, CROP_ORDER[Number(key) - 1]);
  } else if (key === 'w') {
    doWater(game);
  } else if (key === 'h') {
    doHarvest(game);
  } else if (key === ' ') {
    ev.preventDefault();
    doEndDay(game);
  } else if (key === 'arrowright') {
    state.selected = (state.selected + 1) % 6;
  } else if (key === 'arrowleft') {
    state.selected = (state.selected + 5) % 6;
  }
}
