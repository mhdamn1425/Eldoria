const moveRate = 43;
const WINDUP_DURATION = 0.5;

export class Enemy {
  constructor(
    x,
    y,
    patrol = [
      [x, y],
      [x + 54, y],
    ],
  ) {
    this.x = x;
    this.y = y;
    this.home = [x, y];
    this.patrol = patrol;
    this.waypoint = 1 % patrol.length;
    this.hp = this.maxHp = 82;
    this.direction = "left";
    this.look = [-1, 0];
    this.whiteFlash = 0;
    this.windupDuration = WINDUP_DURATION;
    this.setState("Idle", 0.6);
  }
  setState(state, duration = Infinity) {
    this.state = state;
    this.remaining = duration;
    this.duration = duration;
    this.age = 0;
  }
  hit(attack, move, die) {
    if (this.state === "Death") return;
    this.hp = Math.max(0, this.hp - attack.data.damage);
    this.whiteFlash = 0.04;
    const [dx, dy] = attack.direction;
    move(this, dx * attack.data.push, dy * attack.data.push);
    if (!this.hp) {
      this.setState("Death");
      die(this);
    } else this.setState("Hurt", attack.data.stop + 0.12);
  }
  aim(dx, dy) {
    if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
    this.look =
      Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    this.direction = dx < 0 ? "left" : "right";
  }
  inStrikeRange(player, pad = 0) {
    const [fx, fy] = this.look;
    const px = player.x - this.x;
    const py = player.y - this.y;
    return (
      px * fx + py * fy >= -5 - pad &&
      Math.abs(px * fy - py * fx) < 19 + pad &&
      Math.hypot(px, py) < 34 + pad
    );
  }
  isThreatening(player, windowSec = 0.16) {
    if (!this.hp || this.state === "Death") return false;
    if (
      this.state === "Attack Windup" &&
      this.remaining > 0 &&
      this.remaining <= windowSec
    ) {
      return this.inStrikeRange(player, 6);
    }
    if (this.state === "Attack" && this.age <= 0.08) {
      return this.inStrikeRange(player, 6);
    }
    return false;
  }
  step(dt, player, move, damage) {
    this.remaining -= dt;
    this.age += dt;
    this.whiteFlash = Math.max(0, this.whiteFlash - dt);
    const dx = player.x - this.x,
      dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);
    const leash =
      Math.hypot(player.x - this.home[0], player.y - this.home[1]) <= 205;
    const walk = (x, y, speed) => {
      const length = Math.max(1, Math.hypot(x, y));
      this.aim(x, y);
      move(this, (x / length) * speed * dt, (y / length) * speed * dt);
    };
    switch (this.state) {
      case "Idle":
        if (leash && distance < 118) this.setState("Alert", 0.3);
        else if (this.remaining <= 0) this.setState("Patrol");
        break;
      case "Patrol": {
        if (leash && distance < 118) {
          this.setState("Alert", 0.3);
          break;
        }
        const [x, y] = this.patrol[this.waypoint];
        if (Math.hypot(x - this.x, y - this.y) < 4) {
          this.waypoint = (this.waypoint + 1) % this.patrol.length;
          this.setState("Idle", 1);
        } else walk(x - this.x, y - this.y, 20);
        break;
      }
      case "Alert":
        this.aim(dx, dy);
        if (this.remaining <= 0) this.setState("Chase");
        break;
      case "Chase":
        if (!leash) this.setState("Patrol");
        else if (distance < 27) {
          this.aim(dx, dy);
          this.setState("Attack Windup", this.windupDuration);
        } else walk(dx, dy, moveRate);
        break;
      case "Attack Windup":
        if (this.remaining <= 0) {
          this.setState("Attack", 0.15);
          const [fx, fy] = this.look;
          move(this, fx * 5, fy * 5);
          if (this.inStrikeRange(player)) damage(12);
        }
        break;
      case "Attack":
        if (this.remaining <= 0) this.setState("Recovery", 0.46);
        break;
      case "Recovery":
      case "Hurt":
        if (this.remaining <= 0) this.setState(leash ? "Chase" : "Patrol");
        break;
    }
  }
  drawTelegraph(ctx, time = 0) {
    if (!this.hp || this.state !== "Attack Windup") return;
    const progress = Math.max(
      0,
      Math.min(1, 1 - this.remaining / this.windupDuration),
    );
    const imminent = this.remaining <= 0.16;
    const [fx, fy] = this.look;
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.rotate(Math.atan2(fy, fx));
    ctx.fillStyle = imminent
      ? "rgba(255,214,112,0.34)"
      : "rgba(223,81,60," + (0.16 + 0.14 * progress) + ")";
    ctx.strokeStyle = imminent
      ? Math.floor(time * 24) % 2
        ? "#ffffff"
        : "#ffe082"
      : "#ff9b70";
    ctx.lineWidth = 1;
    ctx.fillRect(-4, -15, 36, 30);
    ctx.strokeRect(-4, -15, 36, 30);
    ctx.fillStyle = imminent ? "#fff4c2" : "#f3b67d";
    ctx.fillRect(Math.round(-4 + 36 * progress), -15, 1, 30);
    ctx.restore();
  }
  drawTelegraphIcon(ctx, time = 0) {
    if (!this.hp || this.state !== "Attack Windup") return;
    const imminent = this.remaining <= 0.16;
    const px = Math.round(this.x);
    const py = Math.round(this.y - 40 - (imminent ? 2 : 0));
    ctx.save();
    ctx.fillStyle = "#2b1616";
    ctx.fillRect(px - 4, py - 2, 9, 12);
    ctx.fillStyle = imminent
      ? Math.floor(time * 24) % 2
        ? "#ffffff"
        : "#ffe58b"
      : "#ff5c4d";
    ctx.fillRect(px - 3, py - 1, 7, 10);
    ctx.fillStyle = imminent ? "#2b1616" : "#fff4d2";
    ctx.fillRect(px - 1, py, 3, 5);
    ctx.fillRect(px - 1, py + 6, 3, 2);
    if (imminent) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(px - 7, py + 3, 2, 2);
      ctx.fillRect(px + 6, py + 3, 2, 2);
    }
    ctx.restore();
  }
}
