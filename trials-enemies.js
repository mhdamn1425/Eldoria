/*
 * The encounter owns spawn positions, navigation bounds, wave progress and item drops.
 * Each TrialFoe owns one spawn's transient AI. step() receives delta seconds and
 * collision-safe move(entity,dx,dy), damage(amount,kx,ky), summon(x,y), phase(),
 * optional sound(key), enemies, and canAttack (boolean or function).
 * The existing Combo calls hit(swing,move) once after its directional hit test.
 */
const TAU = Math.PI * 2;
const MIN_TELEGRAPH_SECONDS = 0.38;
const liveFoes = new Map();
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const unit = (dx, dy) => {
  const length = Math.hypot(dx, dy) || 1;
  return [dx / length, dy / length];
};

export function hasImminentTrialThreat(player, windowSec = 0.16) {
  const now = performance.now();
  let threatened = false;
  for (const [foe, seenAt] of liveFoes) {
    if (now - seenAt > 250 || !foe.hp) {
      liveFoes.delete(foe);
      continue;
    }
    if (foe.isThreatening(player, windowSec)) threatened = true;
  }
  return threatened;
}

export class TrialFoe {
  constructor(id, def, x, y, index = 0) {
    Object.assign(this, { id, def, x, y, index });
    this.home = { x, y };
    this.hp = this.maxHp = def.stats.max_hp;
    this.radius = def.stats.collision_radius_px;
    this.goblin = id === "goblin_scout";
    this.boss = id === "orc_warlord";
    this.look = [0, 1];
    this.clock = 0;
    this.deadAge = 0;
    this.age = 0;
    this.phaseNumber = 1;
    this.pattern = 0;
    this.wait = 0.4 + index * 0.17;
    this.lastCast = new Map();
    this.way = 1;
    this.engaged = this.boss;
    this.state = "patrol";
    this.walking = false;
    this.flash = 0;
    this.whiteFlash = 0;
    this.skirtTime = 0;
    this.skirtSide = index % 2 ? 1 : -1;
  }
  get attacking() {
    return this.state === "windup" || this.state === "active";
  }
  getTelegraphDuration() {
    return Math.max(
      MIN_TELEGRAPH_SECONDS,
      this.cast?.telegraph_seconds ?? 0.45,
    );
  }
  setState(name) {
    this.state = name;
    this.age = 0;
    this.walking = false;
  }
  hit(swing, move) {
    if (!this.hp || this.lastSwing === swing) return false;
    this.lastSwing = swing;
    this.engaged = true;
    this.hp = Math.max(0, this.hp - swing.data.damage);
    const push = this.boss ? 0 : swing.data.push * (this.goblin ? 1 : 0.55);
    if (push) move(this, swing.direction[0] * push, swing.direction[1] * push);
    this.whiteFlash = 0.04;
    this.flash = 0.14;
    if (!this.hp) {
      liveFoes.delete(this);
      this.setState("death");
    } else if (!this.boss && this.state !== "active") {
      this.setState("hurt");
      this.wait = Math.max(this.wait, 0.23);
    }
    return true;
  }
  walk(dx, dy, speed, dt, { move, enemies = [] }) {
    const [ux, uy] = unit(dx, dy);
    let vx = ux,
      vy = uy;
    for (const peer of enemies) {
      if (peer === this || !peer.hp) continue;
      const gap = distance(this, peer);
      const spacing = (this.radius + peer.radius) * 0.87;
      if (gap < spacing) {
        const [nx, ny] = gap
          ? unit(this.x - peer.x, this.y - peer.y)
          : [this.skirtSide, 0];
        const force = 1.65 * (1 - gap / spacing);
        vx += nx * force;
        vy += ny * force;
      }
    }
    let [mx, my] = unit(vx, vy);
    const x = this.x,
      y = this.y,
      step = speed * dt;
    // Briefly follow the wall edge if the direct pursuit vector is obstructed.
    if (this.skirtTime > 0) {
      [mx, my] = [-uy * this.skirtSide, ux * this.skirtSide];
      this.skirtTime -= dt;
    }
    move(this, mx * step, my * step);
    const progress = Math.hypot(this.x - x, this.y - y);
    if (progress < step * 0.2) {
      if (this.skirtTime > 0) this.skirtSide *= -1;
      this.skirtTime = 0.44;
    }
    this.walking = progress > 0.05;
    if (this.walking) this.look = [mx, my];
  }
  chooseCast(enemies) {
    const available = this.def.attacks.filter(
      (a) => !a.phases || a.phases.includes(this.phaseNumber),
    );
    for (let i = 0; i < available.length; i++) {
      const index = (this.pattern + i) % available.length;
      const cast = available[index];
      if (
        this.clock - (this.lastCast.get(cast.id) ?? -Infinity) <
        cast.cooldown_seconds
      )
        continue;
      if (cast.type === "summon" && enemies.some((e) => e.goblin && e.hp > 0))
        continue;
      this.pattern = (index + 1) % available.length;
      return cast;
    }
    return null;
  }
  startCast(cast, p, sound) {
    this.cast = cast;
    this.lastCast.set(cast.id, this.clock);
    this.strike = 1;
    this.struck = false;
    this.look = unit(p.x - this.x, p.y - this.y);
    this.center = { x: this.x, y: this.y };
    this.setState("windup");
    sound?.(this.boss ? "heavy" : this.goblin ? "thrust" : "dodge");
  }
  inStrikeArea(p, pad = 0) {
    const a = this.cast;
    if (!a || !this.center) return false;
    const dx = p.x - this.center.x,
      dy = p.y - this.center.y;
    const [ux, uy] = this.look;
    const projection = dx * ux + dy * uy;
    return a.radius_px
      ? Math.hypot(dx, dy) <= a.radius_px + pad
      : projection >= -2 - pad &&
          projection <= a.reach_px + pad &&
          Math.abs(dx * uy - dy * ux) <= (a.half_width_px ?? 23) + pad;
  }
  isThreatening(p, windowSec = 0.16) {
    if (!this.hp || !this.cast || !this.cast.damage) return false;
    if (this.state === "windup") {
      const remaining = this.getTelegraphDuration() - this.age;
      return remaining >= 0 && remaining <= windowSec && this.inStrikeArea(p, 8);
    }
    if (this.state === "active") {
      return !this.struck && this.age <= 0.08 && this.inStrikeArea(p, 8);
    }
    return false;
  }
  resolveStrike(p, { damage }) {
    const a = this.cast;
    if (this.struck || !a.damage) return;
    if (this.inStrikeArea(p)) {
      this.struck = true;
      const dx = p.x - this.center.x,
        dy = p.y - this.center.y;
      const [nx, ny] = unit(dx, dy);
      const knock = a.knockback_px ?? 12;
      damage(a.damage, nx * knock, ny * knock);
    }
  }
  step(dt, p, hooks) {
    this.clock += dt;
    this.age += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.whiteFlash = Math.max(0, this.whiteFlash - dt);
    this.wait = Math.max(0, this.wait - dt);
    if (!this.hp) {
      liveFoes.delete(this);
      this.deadAge += dt;
      return;
    }
    liveFoes.set(this, performance.now());
    const allies = hooks.enemies ?? [];
    const stats = this.def.stats;
    if (
      this.boss &&
      this.phaseNumber === 1 &&
      this.hp <= this.maxHp * this.def.boss.phase_threshold_fraction
    ) {
      this.phaseNumber = 2;
      this.pattern = 2;
      this.setState("recovery");
      this.recovery = 0.75;
      hooks.phase?.();
    }
    const gap = distance(this, p);
    if (this.state === "windup") {
      if (this.age >= this.getTelegraphDuration()) {
        this.setState("active");
        if (this.cast.type === "summon") {
          const count = allies.filter((e) => e.goblin && e.hp).length;
          if (count < this.cast.max_concurrent_summons)
            hooks.summon?.(
              this.x - this.look[0] * 34,
              this.y - this.look[1] * 34,
            );
        } else this.resolveStrike(p, hooks);
      }
      return;
    }
    if (this.state === "active") {
      this.resolveStrike(p, hooks);
      if (this.age >= (this.cast.active_seconds ?? 0.14)) {
        if (this.cast.type === "two_marked_ground_aoes" && this.strike === 1) {
          this.strike = 2; // A double slam can hit a given target only once per cast.
          this.center = { x: p.x, y: p.y };
          this.setState("windup");
        } else {
          this.setState("recovery");
          this.recovery = this.cast.recovery_seconds ?? 0.72;
          this.wait = Math.max(this.wait, this.recovery + 0.18);
        }
      }
      return;
    }
    if (this.state === "recovery" || this.state === "hurt") {
      if (
        this.age >=
        (this.state === "recovery"
          ? this.recovery
          : this.goblin
            ? 0.3
            : 0.16)
      )
        this.setState("chase");
      return;
    }
    if (!this.engaged) {
      if (gap <= stats.detect_radius_px) {
        this.engaged = true;
        this.setState("chase");
        hooks.sound?.("npc");
      } else {
        const offset = (this.index % 2 ? 16 : -16) * this.way;
        const target = this.home.x + offset;
        if (Math.abs(target - this.x) < 3 || this.age > 1.7) {
          this.way *= -1;
          this.age = 0;
        }
        this.walk(
          target - this.x,
          this.home.y - this.y,
          stats.patrol_speed_px_s,
          dt,
          hooks,
        );
        return;
      }
    }
    this.walking = false;
    const engaged = allies.some((e) => e !== this && e.hp && e.attacking);
    const allowed =
      typeof hooks.canAttack === "function"
        ? hooks.canAttack(this)
        : hooks.canAttack !== false;
    if (gap <= stats.attack_reach_px && !this.wait && allowed && !engaged) {
      const cast = this.chooseCast(allies);
      if (cast) {
        this.startCast(cast, p, hooks.sound);
        return;
      }
    }
    if (gap > stats.attack_reach_px * 0.79)
      this.walk(p.x - this.x, p.y - this.y, stats.chase_speed_px_s, dt, hooks);
    else if (gap > 1) this.look = unit(p.x - this.x, p.y - this.y);
  }
  drawWarning(ctx) {
    const a = this.cast;
    const active = this.state === "active";
    const total = this.getTelegraphDuration();
    const progress = active ? 1 : Math.min(1, this.age / total);
    const imminent = !active && total - this.age <= 0.16;
    const pulse = 0.5 + 0.5 * Math.sin(this.clock * 18);
    ctx.save();
    ctx.translate(Math.round(this.center.x), Math.round(this.center.y));
    ctx.fillStyle = active
      ? "rgba(255,207,109,.55)"
      : imminent
        ? "rgba(255,214,112,.32)"
        : "rgba(223,81,60," + (0.14 + 0.13 * progress) + ")";
    ctx.strokeStyle = active
      ? "#fff0b6"
      : imminent
        ? Math.floor(this.clock * 24) % 2
          ? "#ffffff"
          : "#ffe082"
        : pulse > 0.5
          ? "#ffbd79"
          : "#e88258";
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (a.radius_px || a.type === "summon") {
      const r = a.radius_px ?? 20;
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, Math.round(r * progress)), 0, TAU);
      ctx.stroke();
    } else {
      ctx.rotate(Math.atan2(this.look[1], this.look[0]));
      const w = a.half_width_px ?? 23;
      ctx.rect(-2, -w, a.reach_px + 2, 2 * w);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = imminent ? "#fff4c2" : "#f3b67d";
      ctx.fillRect(Math.round(a.reach_px * progress), -w, 1, 2 * w);
    }
    ctx.restore();
  }
  drawTelegraphIcon(ctx) {
    if (!this.hp || this.state !== "windup") return;
    const total = this.getTelegraphDuration();
    const imminent = total - this.age <= 0.16;
    const blink = Math.floor(this.clock * 24) % 2 === 0;
    const offsetY = this.boss ? 58 : this.goblin ? 36 : 44;
    const px = Math.round(this.x);
    const py = Math.round(this.y - offsetY - (imminent ? 2 : 0));
    ctx.save();
    ctx.fillStyle = "#241315";
    ctx.fillRect(px - 4, py - 2, 9, 12);
    ctx.fillStyle = imminent
      ? blink
        ? "#ffffff"
        : "#ffe58b"
      : this.cast?.type === "summon"
        ? "#7cffe0"
        : "#ff5c4d";
    ctx.fillRect(px - 3, py - 1, 7, 10);
    ctx.fillStyle = imminent ? "#241315" : "#fff4d2";
    ctx.fillRect(px - 1, py, 3, 5);
    ctx.fillRect(px - 1, py + 6, 3, 2);
    if (imminent) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(px - 7, py + 3, 2, 2);
      ctx.fillRect(px + 6, py + 3, 2, 2);
    }
    ctx.restore();
  }
  draw(ctx, drawActor, time) {
    if (!this.hp && this.deadAge >= 0.85) return;
    if (this.attacking) this.drawWarning(ctx);
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.imageSmoothingEnabled = false;
    if (!this.hp) ctx.globalAlpha = Math.min(1, (0.85 - this.deadAge) * 4);
    ctx.fillStyle = "rgba(17,20,26,.38)";
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius * 0.78, 3, 0, 0, TAU);
    ctx.fill();
    if (this.whiteFlash > 0) ctx.filter = "brightness(0) invert(1)";
    else if (this.flash > 0) ctx.filter = "brightness(1.45)";
    if (this.goblin) {
      const [dx, dy] = this.look;
      const direction =
        Math.abs(dx) > Math.abs(dy)
          ? dx < 0
            ? "left"
            : "right"
          : dy < 0
            ? "up"
            : "down";
      const pose = !this.hp
        ? "death"
        : this.state === "hurt"
          ? "hurt"
          : this.attacking
            ? "attack"
            : this.walking
              ? "walk"
              : "idle";
      let age = this.clock;
      if (pose === "death") age = this.deadAge;
      if (pose === "hurt" || pose === "attack") age = this.age;
      if (this.state === "active") age += this.getTelegraphDuration();
      drawActor(ctx, "goblin_scout", 0, 0, direction, pose, age);
    } else {
      const crusher = this.id === "orc_crusher";
      const scale = this.boss ? 1.5 : crusher ? 1.18 : 1;
      ctx.scale(scale, scale);
      if (this.phaseNumber === 2 && this.whiteFlash <= 0 && this.flash <= 0)
        ctx.filter = "sepia(.28) saturate(1.4)";
      const pose = !this.hp
        ? "death"
        : this.walking
          ? "walk"
          : this.flash > 0
            ? "hurt"
            : "idle";
      const tilt =
        this.state === "windup" ? -0.065 : this.state === "active" ? 0.09 : 0;
      ctx.rotate(tilt * Math.sign(this.look[0] || 1));
      drawActor(
        ctx,
        "orc",
        0,
        0,
        this.look[0] < 0 ? "left" : "right",
        pose,
        !this.hp ? this.deadAge : this.clock,
      );
      if (this.hp && this.boss) {
        ctx.fillStyle = "#66373c";
        ctx.fillRect(-6, -33, 11, 3);
        ctx.fillStyle = "#ddb766";
        ctx.fillRect(-6, -34, 11, 2);
        for (const x of [-6, -1, 3]) ctx.fillRect(x, -37, 2, 4);
        ctx.fillStyle = this.phaseNumber === 2 ? "#ff9560" : "#70ddd2";
        ctx.fillRect(-1, -34, 2, 2);
      }
    }
    ctx.restore();
    if (this.hp && this.hp < this.maxHp && !this.boss) {
      const hx = Math.round(this.x - 10);
      const hy = Math.round(this.y - (this.goblin ? 31 : 40));
      ctx.fillStyle = "#242733";
      ctx.fillRect(hx, hy, 20, 3);
      ctx.fillStyle = "#e2a375";
      ctx.fillRect(hx + 1, hy + 1, Math.ceil((18 * this.hp) / this.maxHp), 1);
    }
    this.drawTelegraphIcon(ctx);
  }
}
