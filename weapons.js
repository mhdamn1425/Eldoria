import { language } from "./i18n.js";

const pick = (ms, en) => (language() === "ms" ? ms : en);

export const WEAPONS = [
  {
    id: "wooden",
    price: 0,
    bonusDamage: 0,
    critChance: 0,
    maxHpBonus: 0,
    color: "#d9b47a",
    get name() {
      return pick("Pedang Latihan", "Training Sword");
    },
    get desc() {
      return pick("Pedang kayu asas daripada Sir Aldric.", "Basic training blade from Sir Aldric.");
    },
  },
  {
    id: "iron",
    price: 30,
    bonusDamage: 5,
    critChance: 0.08,
    maxHpBonus: 0,
    color: "#c9dce8",
    get name() {
      return pick("Pedang Besi Eldoria", "Eldoria Iron Blade");
    },
    get desc() {
      return pick("+5 Serangan · +8% Peluang Kritikal", "+5 Attack · +8% Crit Chance");
    },
  },
  {
    id: "crystal",
    price: 65,
    bonusDamage: 10,
    critChance: 0.14,
    maxHpBonus: 15,
    color: "#8cf7e6",
    get name() {
      return pick("Pedang Kristal Halus", "Crystal-Forged Edge");
    },
    get desc() {
      return pick("+10 Serangan · +14% Kritikal · +15 HP Maks", "+10 Attack · +14% Crit · +15 Max HP");
    },
  },
  {
    id: "hero",
    price: 115,
    bonusDamage: 16,
    critChance: 0.22,
    maxHpBonus: 30,
    color: "#ffe28a",
    get name() {
      return pick("Bilahan Wira Eldoria", "Blade of Eldoria");
    },
    get desc() {
      return pick("+16 Serangan · +22% Kritikal · +30 HP Maks", "+16 Attack · +22% Crit · +30 Max HP");
    },
  },
];

export const WHETSTONE_PRICE = 15;

export function getWeapon(id) {
  return WEAPONS.find((w) => w.id === id) || WEAPONS[0];
}

export function normalizeWeapons(save) {
  const validIds = new Set(WEAPONS.map((w) => w.id));
  const owned = Array.isArray(save?.weaponsOwned)
    ? save.weaponsOwned.filter((id) => validIds.has(id))
    : [];
  if (save?.sword && !owned.includes("wooden")) owned.unshift("wooden");
  const weapon = validIds.has(save?.weapon) && owned.includes(save.weapon)
    ? save.weapon
    : owned[owned.length - 1] || "wooden";
  return { weapon, weaponsOwned: [...new Set(owned)] };
}

export function getMaxHp(save) {
  const w = getWeapon(save?.weapon);
  return 100 + (save?.sword ? w.maxHpBonus : 0);
}
