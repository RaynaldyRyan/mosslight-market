// Mosslight Market — crop data, prices and season constants.

export const SEASON_DAYS = 12;
export const WATER_CHARGES_PER_DAY = 3;
export const START_COINS = 40;
export const MOISTURE_MAX = 3;
export const FERTILITY_MAX = 3;

// Weather for each of the 12 season days: 'sun' or 'rain'.
export const WEATHER = [
  'sun', 'sun', 'rain', 'sun', 'sun', 'rain',
  'sun', 'sun', 'sun', 'rain', 'sun', 'sun',
];

export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', days: 2, seedCost: 3, sellPrice: 8,
    feed: 0, regrowDays: 0, needsFertile: false,
    note: 'Fast and cheap',
  },
  peas: {
    id: 'peas', name: 'Peas', days: 3, seedCost: 5, sellPrice: 14,
    feed: -1, regrowDays: 0, needsFertile: false,
    note: 'Restores soil',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 5, seedCost: 8, sellPrice: 26,
    feed: 1, regrowDays: 2, needsFertile: false,
    note: 'Regrows fruit',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 7, seedCost: 12, sellPrice: 48,
    feed: 1, regrowDays: 0, needsFertile: true,
    note: 'Needs rich soil',
  },
};

export const CROP_ORDER = ['radish', 'peas', 'tomato', 'pumpkin'];

// Market order for the season: deliver these by the end of day 12.
export const ORDER = { tomato: 3, pumpkin: 2, bonus: 60 };

// Growth stage names by progress ratio.
export function stageOf(crop, growth) {
  if (!crop) return 'empty';
  if (growth >= crop.days) return 'ready';
  const r = growth / crop.days;
  if (growth <= 0) return 'seed';
  if (r < 0.34) return 'sprout';
  if (r < 0.67) return 'leafy';
  return 'flowering';
}

export const PALETTE = {
  sky: '#bfe3ee', skyDeep: '#8fc7dd', grass: '#7fae5a', grassDark: '#5d8a3e',
  cream: '#f7efdc', panel: '#fdf8ec', ink: '#33402a', moss: '#4e7a3a',
  terra: '#c46a45', terraDark: '#9c4f31', soil: '#8a5a3b', soilDark: '#6d4429',
  soilWet: '#5c3a22', gold: '#e8b23a', water: '#5aa9d6', leaf: '#4f9e46',
  leafDark: '#35702e',
};
