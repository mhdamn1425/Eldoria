const clips = {
  idle: { row: 0, frames: 4, fps: 4 },
  walk: { row: 3, frames: 6, fps: 9 },
  run: { row: 6, frames: 6, fps: 13 },
  slice: { row: 9, frames: 8, fps: 27, once: true },
  pierce: { row: 0, frames: 8, fps: 25, once: true, extra: true },
  crush: { row: 3, frames: 8, fps: 18, once: true, extra: true },
  finisher: { row: 6, frames: 8, fps: 16, once: true, extra: true },
  watering: { row: 9, frames: 8, fps: 10, once: true, extra: true },
  fishing: { row: 12, frames: 8, fps: 9, once: true, extra: true },
  interact: { row: 12, frames: 8, fps: 14, once: true },
};
const actorNames = [
  "player",
  "elder",
  "knight",
  "wizard",
  "mira",
  "kael",
  "gardener",
  "courier",
  "fisherman",
];
export async function makeActors() {
  const entries = await Promise.all(
    actorNames.map(async (kind) => {
      const image = new Image();
      image.src = new URL(
        "./actors/" + (kind === "player" ? "traveler" : kind + "-directions") + ".png",
        import.meta.url,
      );
      await image.decode();
      return [kind, image];
    }),
  );
  const images = Object.fromEntries(entries);
  const extra = new Image();
  extra.src = new URL("./actors/actions.png", import.meta.url);
  await extra.decode();
  // Orc rows have different cell widths but share a bottom-center foot origin.
  await Promise.all(
    ["idle", "run", "death"].map(async (name) => {
      const image = new Image();
      image.src = new URL("./actors/orc-" + name + ".png", import.meta.url);
      await image.decode();
      images["orc-" + name] = image;
    }),
  );
  const scoutRoot = new URL("./actors/scout/", import.meta.url);
  const response = await fetch(new URL("animation_config.json", scoutRoot));
  if (!response.ok) throw new Error("Goblin animation metadata unavailable");
  const scout = await response.json();
  await Promise.all(Object.entries(scout.animations).map(async ([name, clip]) => {
    const image = new Image();
    image.src = new URL(clip.file, scoutRoot);
    await image.decode();
    if (image.width !== clip.sheet_size.width || image.height !== clip.sheet_size.height)
      throw new Error("Goblin sheet dimensions differ from metadata: " + name);
    images["scout-" + name] = image;
  }));
  return function drawActor(
    ctx,
    kind,
    x,
    y,
    direction = "down",
    action = "idle",
    time = 0,
  ) {
    if (kind === "goblin_scout") {
      const clip = scout.animations[action] || scout.animations.idle;
      const side = direction === "left" || direction === "right";
      const row = scout.direction_rows[side ? "side" : direction];
      const {width, height} = scout.frame_size;
      const tick = Math.floor(Math.max(0,time) * clip.fps);
      let frame = clip.loop ? tick % clip.frames_per_direction : Math.min(tick, clip.frames_per_direction - 1);
      // Lateral hurt cell 3 was drawn at half the scale of the surrounding art.
      if (side && action === "hurt" && frame === 2) frame = 0;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(direction === "left" ? -0.5 : 0.5, 0.5);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(images["scout-" + action], frame * width, row * height, width, height,
        -scout.anchor.x, -scout.anchor.y, width, height);
      ctx.restore();
      return;
    }
    if (kind === "orc") {
      const clip =
        action === "death" ? "death" : action === "walk" ? "run" : "idle";
      const image = images["orc-" + clip];
      if (!image) return;
      const cell = clip === "death" ? 96 : image.height;
      const count = image.width / cell;
      const tick = Math.floor(time * (clip === "death" ? 9 : 8));
      const frame = clip === "death" ? Math.min(count - 1, tick) : tick % count;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (direction === "left") ctx.scale(-1, 1);
      if (action === "hurt") ctx.filter = "brightness(1.65) saturate(.6)";
      ctx.drawImage(
        image,
        frame * cell,
        0,
        cell,
        image.height,
        -cell / 2,
        -image.height,
        cell,
        image.height,
      );
      ctx.restore();
      return;
    }
    const image = images[kind];
    if (!image) return;
    const player = kind === "player";
    const dodge = player && action === "dodge";
    const moving = action === "walk" || action === "run";
    // Each NPC has native-resolution right, front and back art in 40px cells.
    // Side-facing clips use the source sheet; left is mirrored at the foot origin.
    const clip = player
      ? clips[dodge ? "run" : action] || clips.idle
      : { frames: moving ? 6 : 4, fps: moving ? 8 : 3 };
    const cell = player ? 64 : 40;
    const row = player
      ? clip.row + (direction === "up" ? 2 : direction === "down" ? 0 : 1)
      : (moving ? 3 : 0) + (direction === "up" ? 2 : direction === "down" ? 1 : 0);
    const tick = Math.floor(Math.max(0, time) * clip.fps);
    const frame = clip.once ? Math.min(clip.frames - 1, tick) : tick % clip.frames;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "rgba(24,31,26,.26)";
    ctx.fillRect(-6, -2, 12, 3);
    ctx.fillRect(-8, -1, 16, 1);
    if (direction === "left") ctx.scale(-1, 1);
    const baseline = player ? 48 : 38;
    if (dodge) {
      const lift = Math.max(0, Math.sin(Math.min(1, time / 0.24) * Math.PI));
      ctx.translate(0, -Math.round(lift * 3));
      ctx.fillStyle = "#dfd4a0";
      ctx.fillRect(-12, 0, 3, 1);
      ctx.fillRect(-16, -2, 2, 1);
    }
    ctx.drawImage(
      clip.extra ? extra : image,
      frame * cell,
      row * cell,
      cell,
      cell,
      -cell / 2,
      -baseline,
      cell,
      cell,
    );
    ctx.restore();
  };
}
