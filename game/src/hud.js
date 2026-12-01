// Mosslight Market — on-screen HUD: season calendar, coins, seed shop,
// harvest basket, market order, action buttons and messages.

import { CROPS, CROP_ORDER, PALETTE, SEASON_DAYS, WEATHER } from './config.js';
import { basketValue, finalScore, isReady, orderProgress, weatherToday } from './state.js';
import { drawPlant, VIEW } from './render.js';

// Clickable regions, rebuilt each frame so input.js can hit-test them.
export const buttons = [];

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill(); ctx.stroke();
}

function button(ctx, id, x, y, w, h, label, enabled, fill) {
  buttons.push({ id, x, y, w, h, enabled });
  ctx.fillStyle = enabled ? (fill || PALETTE.moss) : '#b9b3a4';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
}

function drawCalendar(ctx, state) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Season calendar', 316, 24);
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const x = 316 + (d - 1) * 52;
    const y = 28;
    const today = d === state.day;
    const past = d < state.day;
    ctx.fillStyle = today ? PALETTE.gold : past ? '#cfd8bd' : PALETTE.cream;
    ctx.strokeStyle = today ? PALETTE.terraDark : '#b9a97e';
    ctx.lineWidth = today ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, 48, 56, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + 24, y + 22);
    if (WEATHER[d - 1] === 'rain') {
      ctx.fillStyle = PALETTE.water;
      ctx.beginPath(); ctx.arc(x + 24, y + 36, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x + 18, y + 44, 3, 6); ctx.fillRect(x + 27, y + 44, 3, 6);
    } else {
      ctx.fillStyle = '#e8a623';
      ctx.beginPath(); ctx.arc(x + 24, y + 42, 7, 0, Math.PI * 2); ctx.fill();
    }
    if (today) {
      ctx.fillStyle = PALETTE.terraDark;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText('TODAY', x + 24, y + 66);
    }
  }
}

function drawSeedShop(ctx, state) {
  panel(ctx, 14, 104, 282, 330);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seeds — click to plant', 28, 132);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 144 + i * 72;
    const has = state.seeds[id] > 0;
    ctx.fillStyle = has ? '#f2ead2' : '#e6e0d0';
    ctx.beginPath();
    ctx.roundRect(24, y, 262, 64, 9);
    ctx.fill();
    drawPlant(ctx, id, crop.days, 54, y + 54, 0.5, 0, false);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(crop.name + '  x' + state.seeds[id], 84, y + 22);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#5a6b4a';
    ctx.fillText(crop.days + ' days · sells ' + crop.sellPrice, 84, y + 40);
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(crop.note, 84, y + 56);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = PALETTE.terraDark;
    ctx.textAlign = 'center';
    ctx.fillText('key ' + (i + 1), 249, y + 22);
    buttons.push({ id: 'plant:' + id, x: 24, y, w: 190, h: 64, enabled: has });
    button(ctx, 'buy:' + id, 220, y + 30, 58, 28, 'Buy ' + crop.seedCost, state.coins >= crop.seedCost, PALETTE.terra);
  });
}

function drawOrderAndWater(ctx, state) {
  panel(ctx, 14, 446, 282, 150);
  const p = orderProgress(state);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Market order', 28, 474);
  ctx.font = '15px Georgia, serif';
  if (state.orderDelivered) {
    ctx.fillStyle = PALETTE.moss;
    ctx.fillText('Delivered! Bonus banked.', 28, 500);
  } else {
    ctx.fillText('Tomato ' + p.tomato + '/' + p.tomatoNeed + '   Pumpkin ' + p.pumpkin + '/' + p.pumpkinNeed, 28, 500);
    ctx.fillText('Bonus: ' + p.bonus + ' coins by day 12', 28, 522);
  }
  button(ctx, 'deliver', 28, 534, 110, 34, 'Deliver', p.met && !state.orderDelivered, PALETTE.gold);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  const waterLabel = 'Water left: ' + state.waterLeft;
  ctx.fillText(waterLabel, 148, 557);
  const dotsX = 148 + ctx.measureText(waterLabel).width + 13;
  ctx.fillStyle = PALETTE.water;
  for (let k = 0; k < 3; k++) {
    ctx.globalAlpha = k < state.waterLeft ? 1 : 0.25;
    ctx.beginPath(); ctx.arc(dotsX + k * 12, 550, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBasket(ctx, state) {
  panel(ctx, 984, 104, 282, 250);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Harvest basket', 998, 132);
  CROP_ORDER.forEach((id, i) => {
    const y = 146 + i * 44;
    drawPlant(ctx, id, CROPS[id].days, 1022, y + 34, 0.42, 0, false);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(CROPS[id].name + '  x' + state.basket[id], 1054, y + 22);
    ctx.fillStyle = '#5a6b4a';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('worth ' + (state.basket[id] * CROPS[id].sellPrice), 1054, y + 38);
  });
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Basket value: ' + basketValue(state) + ' coins', 998, 330);
  button(ctx, 'sell', 1150, 306, 104, 34, 'Sell all', basketValue(state) > 0, PALETTE.terra);
}

function drawActions(ctx, state) {
  panel(ctx, 984, 366, 282, 230);
  const bed = state.beds[state.selected];
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Bed ' + (state.selected + 1) + ' selected', 998, 394);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(bed.crop ? CROPS[bed.crop].name + ' · day ' + bed.growth + '/' + CROPS[bed.crop].days : 'Empty — plant a seed', 998, 418);
  ctx.fillText('Moisture ' + bed.moisture + '/3 · Fertility ' + bed.fertility + '/3', 998, 440);
  button(ctx, 'water', 998, 456, 122, 40, 'Water (W)', state.waterLeft > 0 && !state.seasonOver, '#4a90b8');
  button(ctx, 'harvest', 1132, 456, 122, 40, 'Harvest (H)', isReady(bed), PALETTE.gold);
  button(ctx, 'endday', 998, 508, 256, 48, 'End Day  (Space)', !state.seasonOver, PALETTE.moss);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(253,248,236,0.92)';
  ctx.fillRect(0, 0, VIEW.w, 100);
  ctx.strokeStyle = '#d8c9a3';
  ctx.beginPath(); ctx.moveTo(0, 100); ctx.lineTo(VIEW.w, 100); ctx.stroke();
  ctx.fillStyle = PALETTE.moss;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Mosslight Market', 18, 42);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a6b4a';
  ctx.fillText('A 12-day garden season', 20, 66);
  drawCalendar(ctx, state);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Day ' + state.day + ' of 12', 1262, 38);
  ctx.fillStyle = '#b8860b';
  ctx.fillText(state.coins + ' coins', 1262, 66);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a6b4a';
  ctx.fillText(weatherToday(state) === 'rain' ? 'Rain today' : 'Sunny today', 1262, 88);
}

function drawBottom(ctx, state) {
  ctx.fillStyle = 'rgba(253,248,236,0.95)';
  ctx.fillRect(0, 606, VIEW.w, 114);
  ctx.strokeStyle = '#d8c9a3';
  ctx.beginPath(); ctx.moveTo(0, 606); ctx.lineTo(VIEW.w, 606); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 20, 638);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a6b4a';
  if (state.summary) ctx.fillText(state.summary, 20, 664);
  ctx.fillText('Click a bed · keys 1-4 plant · W water · H harvest · Space end day · crops grow overnight only in moist soil', 20, 692);
}

function drawSeasonEnd(ctx, state) {
  ctx.fillStyle = 'rgba(51,64,42,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 390, 170, 500, 380);
  ctx.fillStyle = PALETTE.moss;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Season complete!', 640, 232);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Coins: ' + state.coins, 640, 282);
  ctx.fillText('Harvest basket value: ' + basketValue(state), 640, 314);
  ctx.fillText(state.orderDelivered ? 'Market order: delivered (+60)' : 'Market order: not delivered', 640, 346);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#b8860b';
  ctx.fillText('Final score: ' + finalScore(state), 640, 398);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#5a6b4a';
  ctx.fillText('Harvested: ' + CROP_ORDER.map((id) => CROPS[id].name + ' x' + state.harvested[id]).join(' · '), 640, 434);
  button(ctx, 'restart', 520, 462, 240, 50, 'Play a new season', true, PALETTE.moss);
}

export function drawHud(ctx, state) {
  buttons.length = 0;
  drawTopBar(ctx, state);
  drawSeedShop(ctx, state);
  drawOrderAndWater(ctx, state);
  drawBasket(ctx, state);
  drawActions(ctx, state);
  drawBottom(ctx, state);
  if (state.seasonOver) drawSeasonEnd(ctx, state);
}
