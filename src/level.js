import { BOSS_STAGE, GROUND_Y, VIEW_HEIGHT } from './constants.js';
const BIOMES = [
  { name:'MEADOW', sky:'#6db8e8', hill:'#4d9c52', grass:'#3e9e49', dirt:'#6e472b', tree:['#1f6538','#2c8545','#48a951'], stone:['#777c78','#9b9e91','#c0bd9e'] },
  { name:'TUNDRA', sky:'#94c5e8', hill:'#6a96bd', grass:'#d8fbff', dirt:'#5c7b96', tree:['#2b5e73','#498299','#d8fbff'], stone:['#5c7b96','#86acc7','#d8fbff'], ambient:'#d8fbff' },
  { name:'AUTUMN', sky:'#e0a56b', hill:'#9e6234', grass:'#c45824', dirt:'#5e3922', tree:['#8f3324','#c45824','#e89635'], stone:['#6b6156','#8c8070','#b5a996'] },
  { name:'BOG', sky:'#587868', hill:'#3c5947', grass:'#496e52', dirt:'#362a20', tree:['#243d2d','#34523b','#4d6e4c'], stone:['#4d5c50','#697a6b','#8ea18c'], ambient:'#c9f5a8' },
  { name:'DUNES', sky:'#e8c984', hill:'#c29a53', grass:'#d4b06a', dirt:'#8f6939', tree:['#3f6b36','#568c46','#79b05d'], stone:['#9e7648','#bf925c','#dbba86'] },
  { name:'CRYPT', sky:'#3b354d', hill:'#2c273b', grass:'#585269', dirt:'#262233', tree:['#383447','#4d4761','#6b6582'], stone:['#484457','#666178','#8e89a3'] },
  { name:'ASHLANDS', sky:'#543834', hill:'#3b2725', grass:'#4a4240', dirt:'#292221', tree:['#292221','#3d3230','#594744'], stone:['#36302f','#524947','#ff832e'], ambient:'#ff832e' },
  { name:'SANCTUM', sky:'#4a1818', hill:'#331010', grass:'#7a2c2c', dirt:'#2b0e0e', tree:['#3d1818','#572222','#752e2e'], stone:['#4a2020','#6e3232','#9e5050'], ambient:'#ff832e' },
  { name:'SKY', sky:'#7ecbff', hill:'#bfe6ff', grass:'#ffffff', dirt:'#a9d6f5', tree:['#7ecbff','#a9d6f5','#ffffff'], stone:['#a9d6f5','#d4eeff','#ffffff'], ambient:'#ffffff' },
  { name:'ABYSS', sky:'#181425', hill:'#262b44', grass:'#68386c', dirt:'#262b44', tree:['#262b44','#3a4466','#68386c'], stone:['#262b44','#3a4466','#8b9bb4'], ambient:'#b9f4ff' },
  { name:'VOID', sky:'#0d0a1a', hill:'#1e1638', grass:'#65dcff', dirt:'#2a204a', tree:['#2a204a','#4a3880','#65dcff'], stone:['#2a204a','#4a3880','#b9f4ff'], ambient:'#ffe45c' },
];
export const getBiome = (s) => BIOMES[Math.max(0, Math.min(BIOMES.length - 1, s - 1))];
export function createMonster(level, x, y, minX, maxX) {
  const maxHp = 1 + Math.floor((level - 1) / 2);
  return {
    level, x, y, minX, maxX, hp: maxHp, maxHp, speed: 22 + level * 6,
    facing: -1, aggro: false, walkTime: Math.random() * 10,
    hitTimer: 0, flashTimer: 0, kbVx: 0, slowTimer: 0,
    fireTimer: 2 + Math.random() * 2, isBoss: false,
  };
}
function createBoss(width) {
  return {
    level: BOSS_STAGE, x: width - 90, y: 68, minX: 40, maxX: width - 40,
    hp: 28, maxHp: 28, speed: 40, facing: -1, aggro: true, isBoss: true,
    walkTime: 0, movementTime: 0, colorPhase: 0,
    hitTimer: 0, flashTimer: 0, kbVx: 0, slowTimer: 0, fireballTimer: 2, minionTimer: 6,
  };
}
export function createLevel(stage) {
  const biome = getBiome(stage);
  const ambient = biome.ambient ? Array.from({ length: 14 }, () => ({
    x: Math.random() * 320, y: Math.random() * VIEW_HEIGHT,
    vx: (Math.random() - 0.5) * 10,
    vy: biome.ambient === '#ff832e' ? -12 - Math.random() * 8 : 8 + Math.random() * 8,
    color: biome.ambient,
  })) : [];
  if (stage === 10) {
    const w = 960, h = 1280, grounds = [{ x: 0, y: h - 28, w, h: 28 }], platforms = [{ x: 420, y: 60, w: 120, h: 8 }];
    const monsters = [], gems = [], spikes = [], pickups = [{ x: 480, y: 600, type: 'ice', phase: 0 }];
    const gaps = [140, 720, 360, 660];
    for (let p = 0; p < 5; p++) {
      const sy = 260 + p * 240;
      for (let r = 0; r < 3; r++) {
        const py = sy - 165 + r * 55;
        for (let c = 0; c < 4; c++) {
          const px = 40 + c * 230 + ((p + r) % 2) * 50, pw = 84;
          platforms.push({ x: px, y: py, w: pw, h: 8 }); gems.push({ x: px + 42, y: py - 12, phase: p + c });
          if ((p + r + c) % 4 === 0) monsters.push(createMonster(4 + (p % 4), px + 42, py - 11, px + 8, px + pw - 8));
        }
      }
      if (p < 4) { const gx = gaps[p]; spikes.push({ x: 0, y: sy, w: gx }, { x: gx + 96, y: sy, w: w - gx - 96 }); }
      else { spikes.push({ x: 0, y: sy, w }); platforms.push({ x: 420, y: sy - 32, w: 120, h: 8 }); }
    }
    return { width: w, height: h, vertical: true, startX: 480, startY: 49, biome, grounds, platforms, spikes, trees: [], stones: [], monsters, gems, pickups, goal: { x: 480, y: 1177 }, ambient };
  }
  if (stage === 9 || stage === 10) {
    const down = stage === 10, h = down ? 1320 : 760, grounds = [{ x: 0, y: h - 28, w: 320, h: 28 }], platforms = [{ x: 116, y: 60, w: 88, h: 8 }];
    const monsters = [], gems = [], spikes = [], pickups = [{ x: 160, y: down ? h / 2 : 390, type: down ? 'ice' : 'lightning', phase: 0 }];
    for (let y = h - 72, i = 0; y >= 104; y -= 44, i++) {
      const w = i % 3 ? 56 : 74, x = [28, 126, 224, 132][i % 4];
      platforms.push({ x, y, w, h: 8 }); gems.push({ x: x + w / 2, y: y - 12, phase: i });
      if (i > 1 && i % 3 === 0) monsters.push(createMonster(4 + (i % 4), x + w / 2, y - 11, x + 8, x + w - 8));
      if (down && i > 1 && i % 2 === 0) spikes.push({ x: [124, 28, 220][(i >> 1) % 3], y: y + 18, w: 56 });
    }
    return { width: 320, height: h, vertical: true, startX: 160, startY: down ? 49 : h - 37, biome, grounds, platforms, spikes, trees: [], stones: [], monsters, gems, pickups, goal: { x: 160, y: down ? h - 39 : 49 }, ambient };
  }
  if (stage === 11) {
    const grounds = [{ x: 0, y: GROUND_Y, w: 120, h: 28 }, { x: 1180, y: GROUND_Y, w: 160, h: 28 }], platforms = [], monsters = [], gems = [], pickups = [{ x: 640, y: 66, type: 'lightning', phase: 0 }];
    for (let x = 160, i = 0; x < 1120; x += 110, i++) {
      const y = 128 - (i % 3) * 26; platforms.push({ x, y, w: 58, h: 8 }); gems.push({ x: x + 29, y: y - 14, phase: i });
      if (i % 2 === 1) monsters.push(createMonster(6, x + 29, y - 11, x + 8, x + 50));
    }
    return { width: 1340, gravity: 0.52, biome, grounds, platforms, spikes: [], trees: [], stones: [], monsters, gems, pickups, goal: { x: 1270, y: GROUND_Y - 11 }, ambient };
  }
  if (stage === BOSS_STAGE) {
    const w = 360;
    const grounds = [{ x: 0, y: GROUND_Y, w, h: VIEW_HEIGHT - GROUND_Y }];
    const platforms = [
      { x: 40, y: 118, w: 68, h: 8 }, { x: 146, y: 92, w: 68, h: 8 },
      { x: 252, y: 118, w: 68, h: 8 },
    ];
    return { width: w, biome, grounds, platforms, spikes: [], trees: [], stones: [], monsters: [createBoss(w)], gems: [], pickups: [], goal: null, ambient };
  }
  const width = 1240 + stage * 120, grounds = [], platforms = [], trees = [], stones = [], monsters = [], gems = [], pickups = [];
  let x = 0;
  while (x < width - 220) {
    const w = Math.min(x === 0 ? 190 : 120 + (Math.random() * 100 | 0), width - x);
    grounds.push({ x, y: GROUND_Y, w, h: VIEW_HEIGHT - GROUND_Y });
    for (let sx = x + 22; sx < x + w - 22; sx += 56 + Math.random() * 44) {
      if (Math.random() < 0.55) trees.push({ x: sx, y: GROUND_Y - 11, size: 0.9 + Math.random() * 0.25 });
      else stones.push({ x: sx, y: GROUND_Y - 4, size: 0.8 + Math.random() * 0.35 });
    }
    if (x > 0) monsters.push(createMonster(1 + (Math.random() * stage | 0), x + w / 2, GROUND_Y - 11, x + 12, x + w - 12));
    const gap = stage === 1 && x === 0 ? 0 : 26 + (Math.random() * 12 | 0);
    if (gap > 0) { const gx = x + w + gap / 2; gems.push({ x: gx - 12, y: GROUND_Y - 22, phase: gx * 0.05 }, { x: gx, y: GROUND_Y - 30, phase: gx * 0.05 + 1 }, { x: gx + 12, y: GROUND_Y - 22, phase: gx * 0.05 + 2 }); }
    x += w + gap;
  }
  const endW = Math.max(160, width - x), totalW = x + endW;
  grounds.push({ x, y: GROUND_Y, w: endW, h: VIEW_HEIGHT - GROUND_Y });
  for (let px = 140; px < totalW - 180; px += 118 + (Math.random() * 42 | 0)) {
    const pw = 56 + (Math.random() * 26 | 0);
    platforms.push({ x: px, y: 118, w: pw, h: 8 });
    for (let i = 0; i < 3; i++) { const gx = px + 12 + i * ((pw - 24) / 2); gems.push({ x: gx, y: 106, phase: gx * 0.05 }); }
    if (Math.random() < 0.4) {
      platforms.push({ x: px + 20, y: 86, w: 48, h: 8 });
      if (Math.random() < 0.45) pickups.push({ x: px + 44, y: 74, type: Math.random() < 0.5 ? 'ice' : 'lightning', phase: px * 0.05 });
      else for (let i = 0; i < 3; i++) gems.push({ x: px + 30 + i * 14, y: 74, phase: (px + i) * 0.2 });
    }
    if (Math.random() < 0.65) {
      const lv = 1 + (Math.random() * stage | 0);
      monsters.push(createMonster(lv, px + pw / 2, 107, px + 10, px + pw - 10));
    }
  }
  const goal = { x: totalW - 56, y: GROUND_Y - 11 };
  return { width: totalW, biome, grounds, platforms, trees, stones, monsters, gems, pickups, goal, ambient };
}
