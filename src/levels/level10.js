export default {
  biome: 'ABYSS', width: 960, height: 1280, vertical: true,
  startX: 480, startY: 49, goal: { x: 480, y: 1177 },
  elements: [
    { kind: 'ground', x: 0, y: 1252, w: 960 },
    { kind: 'platform', x: 420, y: 60, w: 120 },
    { kind: 'pickup', x: 480, y: 600, type: 'ice' },
    { kind: 'abyssGrid', gaps: [140, 720, 360, 660] },
  ],
};
