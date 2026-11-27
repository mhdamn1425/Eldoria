export const comboReset = 0.7;
export const attacks = [
  {
    pose: "slice",
    cue: "sword",
    duration: 0.3,
    active: 0.15,
    reach: 35,
    width: 23,
    damage: 15,
    push: 5,
    stop: 0.032,
  },
  {
    pose: "pierce",
    cue: "thrust",
    duration: 0.32,
    active: 0.12,
    reach: 49,
    width: 11,
    damage: 17,
    push: 7,
    stop: 0.036,
  },
  {
    pose: "crush",
    cue: "heavy",
    duration: 0.45,
    active: 0.18,
    reach: 37,
    width: 20,
    damage: 23,
    push: 16,
    stop: 0.044,
  },
  {
    pose: "finisher",
    cue: "finisher",
    duration: 0.5,
    active: 0.25,
    reach: 50,
    width: 34,
    damage: 28,
    push: 24,
    stop: 0.05,
  },
];
const bufferWindow = 0.14;

export function applyCriticalSwing(swing, multiplier = 1.5) {
  if (!swing || swing.crit) return swing;
  swing.crit = true;
  swing.data = {
    ...swing.data,
    damage: Math.round(swing.data.damage * multiplier),
    stop: Math.min(0.05, Math.max(swing.data.stop, 0.045)),
  };
  return swing;
}

export function applyDamageMultiplier(swing, multiplier = 1.2) {
  if (!swing || swing.buffed || !Number.isFinite(multiplier) || multiplier === 1)
    return swing;
  swing.buffed = true;
  swing.data = {
    ...swing.data,
    damage: Math.round(swing.data.damage * multiplier),
  };
  return swing;
}

export class Combo {
  reset() {
    this.current = null;
    this.last = -Infinity;
    this.index = -1;
    this.queued = false;
  }
  constructor() {
    this.reset();
  }
  input(now, direction) {
    if (this.current) {
      if (this.current.age >= this.current.data.duration - bufferWindow)
        this.queued = true;
      return null;
    }
    this.index =
      now - this.last <= comboReset ? (this.index + 1) % attacks.length : 0;
    this.current = {
      data: attacks[this.index],
      direction,
      age: 0,
      contacted: false,
      crit: false,
    };
    return this.current;
  }
  update(dt, now, direction, hit, start) {
    const swing = this.current;
    if (!swing) return;
    swing.age += dt;
    if (!swing.contacted && swing.age >= swing.data.active) {
      swing.contacted = true;
      hit(swing);
    }
    if (swing.age < swing.data.duration) return;
    this.last = now;
    this.current = null;
    if (this.queued) {
      this.queued = false;
      start(this.input(now, direction));
    }
  }
}

export function inAttack(x, y, tx, ty, swing, radius = 0) {
  const [dx, dy] = swing.direction;
  const side = Math.abs((tx - x) * dy - (ty - y) * dx);
  const ahead = (tx - x) * dx + (ty - y) * dy;
  return (
    ahead >= -4 - radius &&
    ahead <= swing.data.reach + radius &&
    side <= swing.data.width + radius
  );
}

export function drawTrail(ctx, swing, x, y) {
  if (!swing || Math.abs(swing.age - swing.data.active) > 0.1) return;
  const [dx, dy] = swing.direction;
  const pose = swing.data.pose;
  const crit = Boolean(swing.crit);
  const n = pose === "finisher" ? 24 : pose === "pierce" ? 10 : 13;
  ctx.save();
  ctx.globalAlpha = 1 - Math.abs(swing.age - swing.data.active) * 9;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const side = (u - 0.5) * swing.data.width * 1.75;
    const ahead =
      pose === "pierce"
        ? 15 + u * 35
        : (pose === "finisher" ? 39 : 30) * Math.sin(0.44 + u * 2.26);
    const skew = pose === "pierce" ? side * 0.23 : side;
    if (pose === "crush") {
      ctx.fillStyle = crit
        ? i % 2
          ? "#7cffe0"
          : "#ffe066"
        : i % 2
          ? "#efd098"
          : "#947250";
      ctx.fillRect(
        Math.round(x + dx * 23 - dy * side * 0.8),
        Math.round(y + dy * 23 + dx * side * 0.8 - Math.sin(u * Math.PI) * 6),
        2,
        2,
      );
      if (i < 8) {
        ctx.fillStyle = crit ? "#ffffff" : "#fff1bc";
        ctx.fillRect(
          Math.round(x + dx * 20),
          Math.round(y + dy * 20 - 30 + i * 3),
          2,
          3,
        );
      }
      continue;
    }
    const px = Math.round(x + dx * ahead - dy * skew);
    const py = Math.round(y - 13 + dy * ahead + dx * skew);
    ctx.fillStyle = crit
      ? i % 2 === 0
        ? "#7cffe0"
        : "#fff0a6"
      : i % 3 === 0
        ? "#fff0b6"
        : pose === "pierce"
          ? "#9eebdd"
          : "#d8ad64";
    if ((pose === "finisher" || crit) && i % 3 !== 0) {
      ctx.fillStyle = crit ? "#ffcf4a" : "#79c8bd";
      ctx.fillRect(
        Math.round(px - dx * 5),
        Math.round(py - dy * 5 + 2),
        3,
        2,
      );
    }
    ctx.fillRect(
      px,
      py,
      pose === "finisher" || crit ? 4 : 3,
      i % 3 === 0 ? 3 : 2,
    );
  }
  ctx.restore();
}
