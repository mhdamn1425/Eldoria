import { t } from "./i18n.js";

export const BUFF_DURATION = 90;
export const FOCUS_REGEN_PER_SEC = 4.5;
export const FOCUS_SURGE_BONUS_SEC = 0.5;
export const ATTACK_BUFF_MULT = 1.2;

export const POTION_SPEC = {
  id: "potion",
  price: 20,
  discountPrice: 15,
  hp: 35,
  cooldown: 0.6,
};

export const buffSpecs = {
  focusRegen: {
    id: "focusRegen",
    icon: "ui/mana.png",
    duration: BUFF_DURATION,
    get label() {
      return t("buff.focusRegen.label");
    },
    get shortLabel() {
      return t("buff.focusRegen.short");
    },
  },
  attackBoost: {
    id: "attackBoost",
    icon: "ui/sword.png",
    duration: BUFF_DURATION,
    get label() {
      return t("buff.attackBoost.label");
    },
    get shortLabel() {
      return t("buff.attackBoost.short");
    },
  },
};

export const meals = [
  {
    id: "bread",
    get name() {
      return t("text.honey.bread");
    },
    get role() {
      return t("meal.bread.role");
    },
    get detail() {
      return t("meal.bread.detail");
    },
    price: 5,
    discountPrice: 4,
    hp: 18,
    focus: 0,
    buff: null,
  },
  {
    id: "soup",
    get name() {
      return t("text.adventurer.s.soup");
    },
    get role() {
      return t("meal.soup.role");
    },
    get detail() {
      return t("meal.soup.detail");
    },
    price: 8,
    discountPrice: 6,
    hp: 20,
    focus: 15,
    buff: { id: "focusRegen", duration: BUFF_DURATION },
  },
  {
    id: "grilled",
    get name() {
      return t("text.grilled.fish");
    },
    get role() {
      return t("meal.grilled.role");
    },
    get detail() {
      return t("meal.grilled.detail");
    },
    price: 12,
    discountPrice: 10,
    hp: 15,
    focus: 0,
    buff: { id: "attackBoost", duration: BUFF_DURATION },
  },
];

export const seats = [
  [210, 175],
  [109, 217],
];

export function mealById(id) {
  return meals.find((m) => m.id === id) || null;
}

export function mealPrice(meal, discounted = false) {
  return discounted && Number.isFinite(meal.discountPrice)
    ? meal.discountPrice
    : meal.price;
}

export function potionPrice(discounted = false) {
  return discounted ? POTION_SPEC.discountPrice : POTION_SPEC.price;
}

export function pantry(saved) {
  return Object.fromEntries(
    meals.map(({ id }) => [
      id,
      Number.isSafeInteger(saved?.[id]) && saved[id] > 0 ? saved[id] : 0,
    ]),
  );
}

export function normalizeBuffs(saved) {
  return Object.fromEntries(
    Object.keys(buffSpecs).map((id) => {
      const value = Number(saved?.[id]);
      return [id, Number.isFinite(value) && value > 0 ? Math.min(value, 300) : 0];
    }),
  );
}

export function applyMealEffect(state, meal) {
  const recovered = Math.min(meal.hp, Math.max(0, 100 - state.hp));
  state.hp = Math.min(100, state.hp + recovered);
  let focusGained = 0;
  if (meal.focus > 0) {
    const currentMana = Number.isFinite(state.mana) ? state.mana : 60;
    focusGained = Math.min(meal.focus, Math.max(0, 100 - currentMana));
    state.mana = Math.min(100, currentMana + focusGained);
  }
  state.buffs = normalizeBuffs(state.buffs);
  let buff = null;
  if (meal.buff && Object.hasOwn(buffSpecs, meal.buff.id)) {
    state.buffs[meal.buff.id] = meal.buff.duration;
    buff = buffSpecs[meal.buff.id];
  }
  return { recovered, focusGained, buff };
}

export function formatBuffTimer(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins + ":" + String(secs).padStart(2, "0");
}
