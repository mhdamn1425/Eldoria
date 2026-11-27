const furnishings = [
  ["shelf", 43, 108, [31, 89, 42, 18]],
  ["counter", 108, 151, [62, 133, 90, 15]],
  ["barrel", 36, 138, [30, 123, 12, 14]],
  ["barrel", 50, 144, [44, 129, 12, 14]],
  ["fireplace", 391, 111, [372, 82, 41, 27]],
  ["bench", 404, 156, [382, 144, 45, 10]],
  ["plant", 433, 86, [429, 76, 9, 9]],
  ["plant", 29, 76, [26, 65, 10, 9]],
  ["round", 211, 157, [198, 131, 25, 15]],
  ["round", 338, 165, [325, 138, 25, 15]],
  ["chair", 210, 114, [204, 103, 11, 10]],
  ["chair", 210, 175, [204, 164, 11, 10]],
  ["chair", 337, 124, [331, 111, 11, 10]],
  ["chair", 337, 188, [331, 176, 11, 10]],
  ["table", 109, 202, [81, 181, 54, 16]],
  ["chair", 109, 217, [103, 206, 11, 10]],
  ["mug", 204, 140],
  ["mug", 332, 148],
  ["platter", 217, 144],
  ["platter", 344, 151],
  ["mug", 96, 190],
  ["platter", 113, 192],
  ["bottles", 104, 128],
  ["plant", 429, 236, [424, 226, 10, 8]],
];
export const roomEntry = [240, 230],
  roomExit = [240, 251],
  tavernDoor = [292, 308];
export async function makeTavern() {
  const images = new Map();
  await Promise.all(
    [...new Set(["floor", ...furnishings.map(([id]) => id)])].map(
      async (id) => {
        const image = new Image();
        image.src = new URL("./world/tavern-" + id + ".png", import.meta.url);
        await image.decode();
        images.set(id, image);
      },
    ),
  );
  const objects = furnishings.map(([id, x, y, solid]) => ({
    x,
    y,
    solid,
    draw(ctx) {
      const im = images.get(id);
      ctx.drawImage(im, x - Math.floor(im.width / 2), y - im.height);
    },
  }));
  objects.push({
    x: 391,
    y: 112,
    draw(ctx, t) {
      const k = Math.floor(t * 9) % 3;
      ctx.fillStyle = "#924a30";
      ctx.fillRect(382, 100, 16, 6);
      ctx.fillStyle = "#e98a47";
      ctx.fillRect(386, 99 - k, 11, 6 + k);
      ctx.fillStyle = "#ffca74";
      ctx.fillRect(391, 100 - k, 4, 4 + k);
      if (k === 1) ctx.fillRect(395, 94, 1, 2);
      // Floating fireplace embers
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.8 + i * 0.37) % 1;
        const ex = Math.round(388 + i * 3 + Math.sin(t * 5 + i * 2) * 3);
        const ey = Math.round(97 - u * 18);
        ctx.fillStyle = u < 0.55 ? "#ffe38e" : "#e37b42";
        ctx.fillRect(ex, ey, 1, 1);
      }
    },
  });
  // Pixel-crisp kitchen steam rising above warm platters on the dining tables.
  for (const [sx, sy, phase] of [
    [113, 186, 0],
    [217, 138, 0.45],
    [344, 145, 0.85],
  ]) {
    objects.push({
      x: sx,
      y: sy + 8,
      draw(ctx, t) {
        for (let i = 0; i < 2; i++) {
          const p = (t * 0.65 + phase + i * 0.5) % 1;
          const ox = Math.round(Math.sin(p * 6 + i * 2) * 1.4);
          const oy = Math.round(p * 9);
          ctx.fillStyle = p < 0.55 ? "#f6e7c8" : "#c6bba4";
          ctx.fillRect(sx - 1 + i * 2 + ox, sy - oy, 1, 2);
        }
      },
    });
  }
  return {
    ground: images.get("floor"),
    objects,
    spots: { mira: [107, 120] },
    width: 480,
    height: 272,
  };
}
