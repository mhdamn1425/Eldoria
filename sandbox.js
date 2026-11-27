import { Enemy } from "./enemies.js";
export async function makeSandbox() {
  const ground = new Image();
  ground.src = new URL("./world/combat-arena.png", import.meta.url);
  await ground.decode();
  const enemy = new Enemy(680, 530, [
    [680, 530],
    [750, 530],
  ]);
  return { enemy, ground, loot: null };
}
export function drawEnemy(ctx, enemy) {
  const { x, y, state, hp, maxHp, look } = enemy;
  if (state === "Attack Windup") {
    ctx.fillStyle = "#bc554e99";
    for (let i = -2; i <= 2; i++) {
      ctx.fillRect(
        Math.round(x + look[0] * 21 - look[1] * i * 5) - 3,
        Math.round(y + look[1] * 21 + look[0] * i * 4) - 2,
        6,
        4,
      );
    }
  }
  if (state === "Attack") {
    ctx.fillStyle = "#ffd69d";
    for (let i = -3; i <= 3; i++) {
      const lead = 24 - Math.abs(i) * 1.6;
      ctx.fillRect(
        Math.round(x + look[0] * lead - look[1] * i * 4),
        Math.round(y - 12 + look[1] * lead + look[0] * i * 3),
        3,
        2,
      );
    }
  }
  if (!hp) return;
  ctx.fillStyle = "#243236";
  ctx.fillRect(x - 15, y - 35, 30, 3);
  ctx.fillStyle = "#e37c66";
  ctx.fillRect(x - 15, y - 35, Math.ceil((30 * hp) / maxHp), 3);
}
