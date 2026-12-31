export default {
  biome: 'VOID', width: 1340, gravity: 0.52,
  goal: { x: 1270, y: 141 },
  elements: [
    { kind: 'ground', x: 0, w: 120 },
    { kind: 'ground', x: 1180, w: 160 },
    { kind: 'pickup', x: 640, y: 66, type: 'lightning' },
    { kind: 'steppingStones', startX: 160, endX: 1120, step: 110, w: 58, monsterEvery: 2, monsterLevel: 6 },
  ],
};
