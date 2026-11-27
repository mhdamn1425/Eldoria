const cellSize = 64;
const indexes = new WeakMap();

// Index each solid in every cell a 4px-wide foot probe can contact.
export function terrainBlocked(world, x, y) {
  let index = indexes.get(world);
  if (!index) {
    index = new Map();
    for (const { solid } of world.objects) {
      if (!solid) continue;
      const [left, top, width, height] = solid;
      for (let row = cell(top - 1); row <= cell(top + height + 2); row++) {
        for (let col = cell(left - 4); col <= cell(left + width + 4); col++) {
          const key = col + ":" + row;
          if (!index.has(key)) index.set(key, []);
          index.get(key).push(solid);
        }
      }
    }
    indexes.set(world, index);
  }
  return index.get(cell(x) + ":" + cell(y))?.some(([left, top, width, height]) =>
    x + 4 > left && x - 4 < left + width && y + 1 > top && y - 2 < top + height
  ) ?? false;
}
function cell(value) {
  return Math.floor(value / cellSize);
}
