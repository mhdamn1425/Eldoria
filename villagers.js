const routines = {
  elder: { type: "stationary" },
  knight: {
    type: "patrol",
    visits: [
      [331, 747, 1.1],
      [294, 733, 2.4],
      [323, 738, 0.8],
    ],
  },
  wizard: {
    type: "routine",
    visits: [
      [1009, 306, 2],
      [1021, 312, 3],
      [1011, 322, 1.3],
    ],
  },
  mira: {
    type: "routine",
    visits: [
      [289, 333, 2],
      [303, 342, 2],
    ],
  },
  kael: {
    type: "routine",
    visits: [
      [995, 726, 1.7],
      [1016, 724, 2],
      [1048, 725, 3],
      [1016, 724, 1],
    ],
  },
  gardener: {
    type: "routine",
    visits: [
      [567, 529, 2],
      [577, 534, 2],
    ],
  },
  courier: {
    type: "patrol",
    visits: [
      [680, 476, 2],
      [677, 504, 2],
      [713, 492, 2],
    ],
  },
};
export function makeVillagers(spots, blocked, overrides = {}) {
  return Object.fromEntries(
    Object.entries({ ...routines, ...overrides })
      .filter(([id]) => spots[id])
      .map(([id, spec], n) => {
        const home = spots[id];
        const visits = [[...home, 3], ...(spec.visits || [])];
        // Validate the continuous path, including the return segment, once per scene.
        const valid = visits.every(([x, y], i) => {
          const [px, py] = visits[(i + visits.length - 1) % visits.length];
          const steps = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 3));
          for (let j = 0; j <= steps; j++)
            if (
              blocked(px + ((x - px) * j) / steps, py + ((y - py) * j) / steps)
            )
              return false;
          return true;
        });
        return [
          id,
          {
            id,
            x: home[0],
            y: home[1],
            home,
            blocked,
            speed: 0,
            phase: 0,
            stalled: 0,
            visits: valid ? visits : visits.slice(0, 1),
            type: spec.type,
            index: 1,
            wait: 2 + n * 0.65,
            direction: "right",
            action: "idle",
          },
        ];
      }),
  );
}
export function face(dx, dy, prior = "down") {
  if (Math.abs(dx) + Math.abs(dy) < 0.01) return prior;
  if (Math.abs(dx) > Math.abs(dy) * 1.15) return dx < 0 ? "left" : "right";
  if (Math.abs(dy) > Math.abs(dx) * 1.15) return dy < 0 ? "up" : "down";
  return ["up", "down"].includes(prior)
    ? dy < 0
      ? "up"
      : "down"
    : dx < 0
      ? "left"
      : "right";
}
export function updateVillagers(villagers, player, dt, t, training) {
  const people = Object.values(villagers);
  for (const npc of people) {
    const duty = npc.id === "knight" && training;
    if (!duty && npc.wait > 0) npc.wait = Math.max(0, npc.wait - dt);
    const destination = duty
      ? npc.visits[0]
      : npc.visits[npc.index % npc.visits.length];
    const [x, y, pause] = destination;
    const dx = x - npc.x,
      dy = y - npc.y,
      d = Math.hypot(dx, dy);
    if (d < 0.8 || (!duty && npc.wait > 0) || npc.visits.length === 1) {
      npc.speed = 0;
      npc.action = "idle";
      npc.phase += dt;
      if (Math.hypot(player.x - npc.x, player.y - npc.y) < 23)
        npc.direction = face(player.x - npc.x, player.y - npc.y, npc.direction);
      else if (npc.visits.length === 1)
        npc.direction = ["left", "up", "down", "left"][Math.floor(t / 5) % 4];
      if (!duty && npc.visits.length > 1 && d < 0.8 && npc.wait === 0) {
        npc.wait = pause;
        npc.index = (npc.index + 1) % npc.visits.length;
        npc.direction =
          {
            wizard: "right",
            knight: "down",
            kael: "up",
            mira: "down",
            gardener: "up",
          }[npc.id] || npc.direction;
      }
      continue;
    }
    npc.speed = Math.min(
      npc.speed + dt * 54,
      duty ? 25 : 18,
      Math.sqrt(80 * d),
    );
    const step = Math.min(d, dt * npc.speed);
    const neighbors = [player, ...people.filter((other) => other !== npc)];
    let moved = false;
    for (const angle of [0, 0.7, -0.7, 1.35, -1.35]) {
      const nx =
        npc.x + (step * (dx * Math.cos(angle) - dy * Math.sin(angle))) / d;
      const ny =
        npc.y + (step * (dy * Math.cos(angle) + dx * Math.sin(angle))) / d;
      if (
        npc.blocked(nx, ny) ||
        neighbors.some(
          (o) =>
            Math.hypot(nx - o.x, (ny - o.y) * 1.35) < 12 &&
            Math.hypot(nx - o.x, (ny - o.y) * 1.35) <=
              Math.hypot(npc.x - o.x, (npc.y - o.y) * 1.35),
        )
      )
        continue;
      npc.direction = face(nx - npc.x, ny - npc.y, npc.direction);
      npc.x = nx;
      npc.y = ny;
      npc.action = "walk";
      npc.phase += step / 16;
      npc.stalled = 0;
      moved = true;
      break;
    }
    if (!moved) {
      npc.stalled += dt;
      npc.action = "idle";
      if (npc.stalled > 1.5 && !duty) {
        npc.index = (npc.index + 1) % npc.visits.length;
        npc.stalled = 0;
      }
    }
  }
}
export function villagerQuestBadge(id, save) {
  if (!save || save.scene !== "village") return null;
  if (id === "gardener") {
    if (save.gardenQuest === "ready") return "ready";
    if (save.gardenQuest === "not-started" && save.stage >= 2) return "offer";
  }
  if (id === "fisherman") {
    if (save.fishingQuest === "ready") return "ready";
    if (save.fishingQuest === "not-started" && save.stage >= 2) return "offer";
  }
  return null;
}
