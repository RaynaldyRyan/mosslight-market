// Mosslight Market — garden state and the plant / water / harvest / end-day rules.

import { CROPS, CROP_ORDER, SEASON_DAYS, WATER_CHARGES_PER_DAY, START_COINS, MOISTURE_MAX, FERTILITY_MAX, WEATHER, ORDER } from './config.js';

export function makeBed() {
  return { crop: null, growth: 0, moisture: 1, fertility: 2 };
}

export function newSeason() {
  return {
    day: 1,
    coins: START_COINS,
    beds: Array.from({ length: 6 }, makeBed),
    seeds: { radish: 3, peas: 2, tomato: 1, pumpkin: 1 },
    basket: { radish: 0, peas: 0, tomato: 0, pumpkin: 0 },
    harvested: { radish: 0, peas: 0, tomato: 0, pumpkin: 0 },
    waterLeft: WATER_CHARGES_PER_DAY,
    selected: 0,
    orderDelivered: false,
    seasonOver: false,
    message: 'Day 1: pick a bed, plant a seed, keep it moist.',
    summary: '',
  };
}

export function weatherToday(state) {
  return WEATHER[Math.min(state.day, SEASON_DAYS) - 1];
}

export function isReady(bed) {
  return bed.crop && bed.growth >= CROPS[bed.crop].days;
}

export function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  if (state.seasonOver) return 'The season is over.';
  if (bed.crop) return 'That bed is already planted.';
  if (state.seeds[cropId] <= 0) return 'No ' + CROPS[cropId].name + ' seeds left. Buy more.';
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  return CROPS[cropId].name + ' planted in bed ' + (bedIndex + 1) + '.';
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) return 'Not enough coins for ' + crop.name + ' seed.';
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  return 'Bought 1 ' + crop.name + ' seed for ' + crop.seedCost + ' coins.';
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.seasonOver) return 'The season is over.';
  if (state.waterLeft <= 0) return 'The watering can is empty today.';
  if (bed.moisture >= MOISTURE_MAX) return 'That bed is already soaked.';
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + 2);
  state.waterLeft -= 1;
  return 'Bed ' + (bedIndex + 1) + ' watered. ' + state.waterLeft + ' charges left.';
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!isReady(bed)) return 'Nothing ripe in that bed yet.';
  const crop = CROPS[bed.crop];
  state.basket[crop.id] += 1;
  state.harvested[crop.id] += 1;
  bed.fertility = Math.max(0, Math.min(FERTILITY_MAX, bed.fertility - crop.feed));
  if (crop.regrowDays > 0) {
    bed.growth = crop.days - crop.regrowDays;
    return crop.name + ' harvested! The vine will fruit again in ' + crop.regrowDays + ' days.';
  }
  bed.crop = null;
  bed.growth = 0;
  return crop.name + ' harvested into the basket.';
}

export function sellBasket(state) {
  let total = 0;
  for (const id of CROP_ORDER) {
    total += state.basket[id] * CROPS[id].sellPrice;
    state.basket[id] = 0;
  }
  if (total <= 0) return 'The basket is empty.';
  state.coins += total;
  return 'Sold the basket for ' + total + ' coins.';
}

export function orderProgress(state) {
  return {
    tomato: Math.min(state.basket.tomato, ORDER.tomato),
    pumpkin: Math.min(state.basket.pumpkin, ORDER.pumpkin),
    tomatoNeed: ORDER.tomato,
    pumpkinNeed: ORDER.pumpkin,
    bonus: ORDER.bonus,
    met: state.basket.tomato >= ORDER.tomato && state.basket.pumpkin >= ORDER.pumpkin,
  };
}

export function deliverOrder(state) {
  if (state.orderDelivered) return 'Order already delivered.';
  const p = orderProgress(state);
  if (!p.met) return 'Order not complete yet.';
  state.basket.tomato -= ORDER.tomato;
  state.basket.pumpkin -= ORDER.pumpkin;
  state.coins += ORDER.bonus;
  state.orderDelivered = true;
  return 'Market order delivered! +' + ORDER.bonus + ' coins bonus.';
}

export function basketValue(state) {
  let total = 0;
  for (const id of CROP_ORDER) total += state.basket[id] * CROPS[id].sellPrice;
  return total;
}

export function finalScore(state) {
  return state.coins + basketValue(state);
}

export function endDay(state) {
  if (state.seasonOver) return 'The season is over.';
  const lines = [];
  let grew = 0;
  let stalled = 0;
  let ripened = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    const wasReady = bed.growth >= crop.days;
    if (bed.moisture <= 0) {
      stalled += 1;
    } else if (crop.needsFertile && bed.fertility < 1) {
      stalled += 1;
    } else if (!wasReady) {
      bed.growth += 1;
      grew += 1;
      if (bed.growth >= crop.days) ripened += 1;
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
  }
  if (grew > 0) lines.push(grew + ' crop' + (grew > 1 ? 's' : '') + ' grew overnight.');
  if (ripened > 0) lines.push(ripened + ' crop' + (ripened > 1 ? 's' : '') + ' ripened and ready!');
  if (stalled > 0) lines.push(stalled + ' crop' + (stalled > 1 ? 's' : '') + ' stalled (dry or poor soil).');
  if (lines.length === 0) lines.push('A quiet night in the garden.');

  if (state.day >= SEASON_DAYS) {
    state.seasonOver = true;
    state.summary = 'Season over. ' + lines.join(' ');
    return state.summary;
  }
  state.day += 1;
  state.waterLeft = WATER_CHARGES_PER_DAY;
  if (weatherToday(state) === 'rain') {
    for (const bed of state.beds) bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + 2);
    lines.push('Rain today: every bed is moist.');
  }
  state.summary = lines.join(' ');
  return 'Day ' + state.day + ' begins. ' + state.summary;
}
