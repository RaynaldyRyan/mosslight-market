// Mosslight Market — canvas drawing: sky, garden beds, plants at every stage,
// the hand with the watering can, and plant / water / harvest effects.

import { CROPS, PALETTE, stageOf } from './config.js';
import { isReady } from './state.js';

export const VIEW = { w: 1280, h: 720 };

// Bed grid: 3 columns x 2 rows, large and central.
export function bedRect(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: 312 + col * 224, y: 118 + row * 228, w: 208, h: 208 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, PALETTE.sky);
  g.addColorStop(0.55, '#dcefd2');
  g.addColorStop(1, PALETTE.grass);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // sun
  ctx.fillStyle = '#f6cf5f';
  ctx.beginPath(); ctx.arc(1218, 44, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(246,207,95,0.35)';
  ctx.beginPath(); ctx.arc(1218, 44, 38, 0, Math.PI * 2); ctx.fill();
  // soft clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[180, 40, 1], [640, 28, 0.8], [980, 52, 0.7]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
    ctx.arc(cx + 22 * s, cy + 3 * s, 14 * s, 0, Math.PI * 2);
    ctx.arc(cx - 22 * s, cy + 4 * s, 13 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // distant hedge
  ctx.fillStyle = PALETTE.grassDark;
  ctx.beginPath();
  ctx.ellipse(640, 112, 720, 26, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawStem(ctx, x, yBase, h) {
  ctx.strokeStyle = PALETTE.leafDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  ctx.quadraticCurveTo(x + 3, yBase - h * 0.6, x, yBase - h);
  ctx.stroke();
}

function drawSparkles(ctx, x, y, t) {
  ctx.fillStyle = PALETTE.gold;
  for (let k = 0; k < 4; k++) {
    const a = t * 0.004 + k * 1.7;
    const sx = x + Math.cos(a) * 34;
    const sy = y + Math.sin(a * 1.3) * 18 - 6;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 2, sy - 2); ctx.lineTo(sx + 6, sy);
    ctx.lineTo(sx + 2, sy + 2); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 2, sy + 2);
    ctx.lineTo(sx - 6, sy); ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath(); ctx.fill();
  }
}

// One plant, drawn by crop and growth stage so each stage reads at a glance.
export function drawPlant(ctx, cropId, growth, cx, baseY, scale, t, sparkle = true) {
  const crop = CROPS[cropId];
  const stage = stageOf(crop, growth);
  const s = scale;
  if (stage === 'seed') {
    ctx.fillStyle = '#e8d9a8';
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * s, baseY - 2, 5 * s, 3.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const h = (stage === 'sprout' ? 26 : stage === 'leafy' ? 52 : 72) * s;
  drawStem(ctx, cx, baseY, h);
  drawLeaf(ctx, cx, baseY - h * 0.45, 26 * s, -0.7, PALETTE.leaf);
  drawLeaf(ctx, cx, baseY - h * 0.6, 26 * s, Math.PI + 0.7, PALETTE.leaf);
  if (stage === 'sprout') {
    drawLeaf(ctx, cx, baseY - h, 18 * s, -1.2, '#6cbf5e');
    drawLeaf(ctx, cx, baseY - h, 18 * s, Math.PI + 1.2, '#6cbf5e');
    return;
  }
  drawLeaf(ctx, cx, baseY - h * 0.8, 30 * s, -0.4, PALETTE.leafDark);
  drawLeaf(ctx, cx, baseY - h * 0.8, 30 * s, Math.PI + 0.4, PALETTE.leafDark);
  drawLeaf(ctx, cx, baseY - h, 24 * s, -1.4, PALETTE.leaf);

  if (cropId === 'radish') {
    if (stage === 'flowering' || stage === 'ready') {
      ctx.fillStyle = '#e2543e';
      ctx.beginPath(); ctx.ellipse(cx, baseY - 6 * s, 13 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f6e8e4';
      ctx.beginPath(); ctx.ellipse(cx - 4 * s, baseY - 10 * s, 5 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (cropId === 'peas') {
    if (stage === 'flowering' || stage === 'ready') {
      ctx.fillStyle = '#ffffff';
      for (const dx of [-14, 12]) {
        ctx.beginPath(); ctx.arc(cx + dx * s, baseY - h * 0.75, 6 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage === 'ready') {
      ctx.fillStyle = '#7cc24a';
      for (const [dx, dy] of [[-18, -34], [16, -44], [0, -58]]) {
        ctx.save();
        ctx.translate(cx + dx * s, baseY + dy * s);
        ctx.rotate(0.5);
        ctx.beginPath(); ctx.ellipse(0, 0, 7 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  } else if (cropId === 'tomato') {
    if (stage === 'flowering' || stage === 'ready') {
      ctx.fillStyle = '#f2c94c';
      for (const dx of [-16, 14]) {
        ctx.beginPath(); ctx.arc(cx + dx * s, baseY - h * 0.7, 5 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage === 'ready') {
      for (const [dx, dy, r] of [[-20, -30, 12], [18, -40, 13], [2, -56, 11]]) {
        ctx.fillStyle = '#d63c2a';
        ctx.beginPath(); ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(cx + (dx - 4) * s, baseY + (dy - 4) * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (cropId === 'pumpkin') {
    if (stage === 'flowering' || stage === 'ready') {
      ctx.fillStyle = '#f5a623';
      ctx.beginPath(); ctx.arc(cx + 16 * s, baseY - h * 0.6, 8 * s, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 'ready') {
      ctx.fillStyle = '#e07b24';
      ctx.beginPath(); ctx.ellipse(cx, baseY - 14 * s, 30 * s, 22 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b55a14';
      ctx.lineWidth = 2.5;
      for (const dx of [-16, 0, 16]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx * s, baseY - 14 * s, 8 * s, 20 * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.leafDark;
      ctx.fillRect(cx - 3 * s, baseY - 40 * s, 6 * s, 8 * s);
    }
  }
  if (stage === 'ready' && sparkle) drawSparkles(ctx, cx, baseY - h * 0.7, t);
}

function drawBed(ctx, bed, rect, selected, t) {
  // wooden frame
  ctx.fillStyle = '#a9743f';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  roundRect(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 9); ctx.fill();
  // soil, darker when moist
  const wet = bed.moisture / 3;
  ctx.fillStyle = wet > 0.6 ? PALETTE.soilWet : wet > 0.2 ? PALETTE.soilDark : PALETTE.soil;
  roundRect(ctx, rect.x + 12, rect.y + 12, rect.w - 24, rect.h - 24, 8); ctx.fill();
  // soil rows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 3; r++) {
    const y = rect.y + 58 + r * 52;
    ctx.beginPath(); ctx.moveTo(rect.x + 22, y); ctx.lineTo(rect.x + rect.w - 22, y); ctx.stroke();
  }
  // plants: three per bed
  if (bed.crop) {
    for (let k = 0; k < 3; k++) {
      drawPlant(ctx, bed.crop, bed.growth, rect.x + 48 + k * 56, rect.y + 128 + (k % 2) * 26, 1, t);
    }
  } else {
    ctx.fillStyle = 'rgba(247,239,220,0.75)';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', rect.x + rect.w / 2, rect.y + rect.h / 2 + 6);
  }
  // moisture drops + fertility dots
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = k < bed.moisture ? PALETTE.water : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(rect.x + 26 + k * 16, rect.y + rect.h - 18, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = k < bed.fertility ? '#b8d97a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 26 - k * 16, rect.y + rect.h - 18, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (isReady(bed)) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY — harvest!', rect.x + rect.w / 2, rect.y + 30);
  }
  if (selected) {
    ctx.strokeStyle = '#fff6d8';
    ctx.lineWidth = 4;
    roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 14); ctx.stroke();
    ctx.strokeStyle = PALETTE.terra;
    ctx.lineWidth = 2;
    roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 16); ctx.stroke();
  }
}

// A hand holding a watering can, tilted over the bed, with falling drops.
export function drawWateringHand(ctx, cx, cy, t, pouring) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.35);
  // can body
  ctx.fillStyle = '#7fb3c8';
  roundRect(ctx, -34, -20, 68, 48, 10); ctx.fill();
  ctx.fillStyle = '#5d8fa8';
  roundRect(ctx, -34, -20, 68, 12, 6); ctx.fill();
  // spout
  ctx.fillStyle = '#7fb3c8';
  ctx.beginPath();
  ctx.moveTo(-32, 6); ctx.lineTo(-72, 34); ctx.lineTo(-64, 44); ctx.lineTo(-30, 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d8fa8';
  ctx.beginPath(); ctx.ellipse(-68, 40, 9, 6, 0.6, 0, Math.PI * 2); ctx.fill();
  // handle
  ctx.strokeStyle = '#5d8fa8';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(6, -26, 22, Math.PI, 0); ctx.stroke();
  // hand gripping the handle
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.ellipse(6, -34, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
  for (let f = 0; f < 4; f++) {
    ctx.beginPath(); ctx.ellipse(-6 + f * 8, -26, 4.5, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#e8a87c';
  ctx.beginPath(); ctx.ellipse(20, -30, 6, 9, 0.5, 0, Math.PI * 2); ctx.fill();
  // sleeve
  ctx.fillStyle = PALETTE.terra;
  roundRect(ctx, -4, -72, 24, 30, 6); ctx.fill();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = PALETTE.water;
    for (let k = 0; k < 14; k++) {
      const phase = ((t * 0.25 + k * 37) % 90) / 90;
      const dx = cx - 78 + (k % 5) * 7 - 12;
      const dy = cy + 52 + phase * 64;
      ctx.globalAlpha = 0.9 - phase * 0.5;
      ctx.beginPath(); ctx.ellipse(dx, dy, 2.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // splash
    ctx.strokeStyle = 'rgba(90,169,214,0.8)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(cx - 84, cy + 122, 12 + k * 9, 4 + k * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function drawEffects(ctx, effects, t) {
  for (const fx of effects) {
    const age = (t - fx.born) / 1000;
    if (age > 1.4) continue;
    const alpha = Math.max(0, 1 - age / 1.4);
    ctx.globalAlpha = alpha;
    if (fx.kind === 'text') {
      ctx.fillStyle = fx.color || PALETTE.gold;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(fx.text, fx.x, fx.y - age * 44);
    } else if (fx.kind === 'pop') {
      ctx.strokeStyle = '#fff6d8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(fx.x, fx.y, 10 + age * 42, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawGarden(ctx, state, fx, t) {
  drawSky(ctx, t);
  for (let i = 0; i < 6; i++) {
    drawBed(ctx, state.beds[i], bedRect(i), i === state.selected, t);
  }
  if (fx.showCan) {
    const r = bedRect(state.selected);
    drawWateringHand(ctx, r.x + r.w / 2 + 66, r.y + 34, t, fx.pouring);
  }
  drawEffects(ctx, fx.effects, t);
}
