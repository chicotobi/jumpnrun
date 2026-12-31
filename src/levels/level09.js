export default {
  biome: 'SKY', width: 320, height: 760, vertical: true,
  startX: 160, startY: 723, goal: { x: 160, y: 49 },
  elements: [
    { kind: 'ground', x: 0, y: 732, w: 320 },
    { kind: 'platform', x: 116, y: 60, w: 88 },
    { kind: 'pickup', x: 160, y: 390, type: 'lightning' },
    { kind: 'tower', topY: 104, startY: 688, stepY: 44 },
  ],
};
