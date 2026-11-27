// The terrain and atlas are rendered at their authored 16-pixel tile scale.
const asset = (name) => new URL("./world/" + name, import.meta.url);
function loadImage(name) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Missing scenery: " + name));
    image.src = asset(name);
  });
}
const SWAY_RE = /(tree|bush|flower|plant|grass|fern|reed|shrub|foliage)/i;
export async function makeWorld() {
  const [terrain, atlas, layout] = await Promise.all([
    loadImage("terrain.png"),
    loadImage("scenery.png"),
    fetch(asset("layout.json")).then((response) => {
      if (!response.ok) throw new Error("Village layout unavailable");
      return response.json();
    }),
  ]);
  const ground = document.createElement("canvas");
  ground.width = terrain.width;
  ground.height = terrain.height;
  ground.getContext("2d").drawImage(terrain, 0, 0);
  const objects = layout.objects.map((o, idx) => {
    const base = layout.index[o.id];
    const frames = layout.animations[o.id];
    const sequence = frames
      ? Array.from(
          { length: frames },
          (_, i) => layout.index[o.id.slice(0, -1) + i],
        )
      : null;
    const sways = !sequence && SWAY_RE.test(o.id);
    const phase = (o.x * 0.031 + o.y * 0.017 + idx * 0.7) % (Math.PI * 2);
    return {
      id: o.id,
      x: o.x,
      y: o.y,
      solid: o.solid,
      draw(ctx, t) {
        if (!base) return;
        const [sx, sy, w, h] = sequence
          ? sequence[Math.floor((t || 0) * 5) % frames]
          : base;
        const left = o.x - Math.floor(w / 2),
          top = o.y - h;
        // Subtle 1px wind sway on tree crowns and flora without shifting solid roots.
        const breeze = sways ? Math.round(Math.sin((t || 0) * 1.65 + phase) * 0.85) : 0;
        if (o.flip) {
          ctx.save();
          ctx.translate(left + w, top);
          ctx.scale(-1, 1);
          if (breeze && h >= 18) {
            const split = Math.floor(h * 0.68);
            ctx.drawImage(atlas, sx, sy, w, split, -breeze, 0, w, split);
            ctx.drawImage(atlas, sx, sy + split, w, h - split, 0, split, w, h - split);
          } else {
            ctx.drawImage(atlas, sx, sy, w, h, 0, 0, w, h);
          }
          ctx.restore();
        } else if (breeze && h >= 18) {
          const split = Math.floor(h * 0.68);
          ctx.drawImage(atlas, sx, sy, w, split, left + breeze, top, w, split);
          ctx.drawImage(atlas, sx, sy + split, w, h - split, left, top + split, w, h - split);
        } else {
          ctx.drawImage(atlas, sx, sy, w, h, left, top, w, h);
        }
      },
    };
  });
  return { ground, objects, spots: layout.spots };
}
