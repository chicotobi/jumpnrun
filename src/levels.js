const proc = (biome, stage) => ({
  biome, width: 1240 + stage * 120,
  elements: [{ kind: 'procedural', stage }],
});
export const LEVELS = [
  proc('MEADOW', 1), proc('TUNDRA', 2), proc('AUTUMN', 3),
  proc('BOG', 4), proc('DUNES', 5), proc('CRYPT', 6), proc('ASHLANDS', 7),
  { biome: 'SANCTUM', width: 360, goal: null, elements: [
    { kind: 'ground', x: 0, w: 360 },
    { kind: 'platform', x: 40, y: 118, w: 68 },
    { kind: 'platform', x: 146, y: 92, w: 68 },
    { kind: 'platform', x: 252, y: 118, w: 68 },
    { kind: 'boss', hp: 28 },
  ]},
  { biome: 'SKY', width: 320, height: 760, vertical: true,
    startX: 160, startY: 723, goal: { x: 160, y: 49 }, elements: [
    { kind: 'ground', x: 0, y: 732, w: 320 },
    { kind: 'platform', x: 116, y: 60, w: 88 },
    { kind: 'pickup', x: 160, y: 390, type: 'lightning' },
    { kind: 'tower', topY: 104, startY: 688, stepY: 44 },
  ]},
  { biome: 'ABYSS', width: 960, height: 1280, vertical: true,
    startX: 480, startY: 49, goal: { x: 480, y: 1177 }, elements: [
    { kind: 'ground', x: 0, y: 1252, w: 960 },
    { kind: 'platform', x: 420, y: 60, w: 120 },
    { kind: 'pickup', x: 480, y: 600, type: 'ice' },
    { kind: 'abyssGrid', gaps: [140, 720, 360, 660] },
  ]},
  { biome: 'VOID', width: 1340, gravity: 0.52,
    goal: { x: 1270, y: 141 }, elements: [
    { kind: 'ground', x: 0, w: 120 },
    { kind: 'ground', x: 1180, w: 160 },
    { kind: 'pickup', x: 640, y: 66, type: 'lightning' },
    { kind: 'steppingStones', startX: 160, endX: 1120, step: 110, w: 58, monsterEvery: 2, monsterLevel: 6 },
  ]},
];
