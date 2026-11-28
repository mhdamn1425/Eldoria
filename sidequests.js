import { t } from "./i18n.js";
import { pantry, normalizeBuffs } from "./meals.js";
import { normalizeWeapons } from "./weapons.js";

export const plantSpots = [
  [236, 482],
  [260, 482],
  [286, 482],
];
export const fishSpot = [270, 836];
export const fishermanHome = [298, 822];
export const sideStates = {
  START: "not-started",
  ACTIVE: "active",
  READY: "ready",
  DONE: "completed",
};

export const sideQuestRewards = {
  gardenQuest: {
    potions: 1,
    food: { soup: 1 },
    gold: 10,
    discount: true,
    intelId: "hearth_focus",
  },
  fishingQuest: {
    potions: 0,
    food: { grilled: 1 },
    gold: 25,
    discount: false,
    intelId: "warlord_slam",
  },
};

export const intelEntries = {
  hearth_focus: {
    get title() {
      return t("intel.hearthFocus.title");
    },
    get body() {
      return t("intel.hearthFocus.body");
    },
  },
  warlord_slam: {
    get title() {
      return t("intel.warlordSlam.title");
    },
    get body() {
      return t("intel.warlordSlam.body");
    },
  },
  courier_vault: {
    get title() {
      return t("intel.courierVault.title");
    },
    get body() {
      return t("intel.courierVault.body");
    },
  },
};

export function unlockIntel(save, id) {
  if (!Object.hasOwn(intelEntries, id)) return false;
  if (!Array.isArray(save.bossIntel)) save.bossIntel = [];
  if (save.bossIntel.includes(id)) return false;
  save.bossIntel.push(id);
  return true;
}

export function claimSideQuestReward(save, questKey) {
  const reward = sideQuestRewards[questKey];
  if (!reward || save[questKey] !== sideStates.READY) return null;
  save[questKey] = sideStates.DONE;
  if (reward.potions) save.potions = (save.potions || 0) + reward.potions;
  if (reward.gold) save.gold = (save.gold || 0) + reward.gold;
  save.food = pantry(save.food);
  for (const [mealId, qty] of Object.entries(reward.food || {})) {
    if (Object.hasOwn(save.food, mealId)) save.food[mealId] += qty;
  }
  if (reward.discount) save.tavernDiscount = true;
  if (reward.intelId) unlockIntel(save, reward.intelId);
  return reward;
}

export function extendSave(save) {
  const base = {
    scene: "village",
    returnedToVillage: false,
    gardenQuest: sideStates.START,
    fishingQuest: sideStates.START,
    watered: [false, false, false],
    fishCaught: 0,
    tavernDiscount: false,
    bossIntel: [],
    playTime: 0,
    enemiesDefeated: 0,
    ...save,
    food: pantry(save.food),
    buffs: normalizeBuffs(save.buffs),
    version: 4,
  };
  base.playTime =
    Number.isFinite(Number(base.playTime)) && Number(base.playTime) > 0
      ? Number(base.playTime)
      : 0;
  base.enemiesDefeated =
    Number.isSafeInteger(base.enemiesDefeated) && base.enemiesDefeated > 0
      ? base.enemiesDefeated
      : 0;
  base.bossIntel = Array.isArray(base.bossIntel)
    ? base.bossIntel.filter((id) => Object.hasOwn(intelEntries, id))
    : [];
  if (base.gardenQuest === sideStates.DONE) {
    base.tavernDiscount = true;
    unlockIntel(base, "hearth_focus");
  }
  if (base.fishingQuest === sideStates.DONE) {
    unlockIntel(base, "warlord_slam");
  }
  Object.assign(base, normalizeWeapons(base));
  return base;
}

export function journalSideQuests(save) {
  const { START, ACTIVE, READY, DONE } = sideStates;
  function text(state, progress, start) {
    return {
      [START]: start,
      [ACTIVE]: progress,
      [READY]: t("text.ready.to.claim.return.to.the.quest.giver"),
      [DONE]: t("text.completed.reward.collected"),
    }[state];
  }
  const intelHtml =
    save.bossIntel && save.bossIntel.length
      ? '<div class="inteljournal"><h3>' +
        t("intel.heading") +
        "</h3>" +
        save.bossIntel
          .map((id) => {
            const note = intelEntries[id];
            return note
              ? "<p><b>" + note.title + "</b><br>" + note.body + "</p>"
              : "";
          })
          .join("") +
        "</div>"
      : "";
  return (
    '<div class="sidejournal">' +
    "<h3>" +
    t("text.optional.quests") +
    "</h3>" +
    "<p>" +
    "<b>" +
    t("text.mira.s.garden") +
    "</b>" +
    "<br>" +
    text(
      save.gardenQuest,
      t("text.water.the.plants") +
        " " +
        save.watered.filter(Boolean).length +
        "/3",
      t("text.meet.the.gardener.west.of.the.village.square"),
    ) +
    "<br><small>" +
    t("side.garden.rewardLine") +
    "</small></p>" +
    "<p>" +
    "<b>" +
    t("text.the.fisherman.s.request") +
    "</b>" +
    "<br>" +
    text(
      save.fishingQuest,
      t("text.fish.caught") + " " + save.fishCaught + "/2",
      t("text.meet.the.fisherman.at.the.southwestern.pond"),
    ) +
    "<br><small>" +
    t("side.fishing.rewardLine") +
    "</small></p></div>" +
    intelHtml
  );
}

export function nearbyActivity(save, distance, locations) {
  if (save.scene === "tavern")
    return distance(locations.roomExit) < 27
      ? { kind: "exit", label: t("text.leave.the.golden.hearth") }
      : null;
  if (distance(locations.tavernDoor) < 23)
    return { kind: "door", label: t("text.enter.the.golden.hearth") };
  if (save.gardenQuest === sideStates.ACTIVE) {
    const plot = plantSpots
      .map((p, index) => ({ index, d: distance(p) }))
      .filter((p) => !save.watered[p.index] && p.d < 23)
      .sort((a, b) => a.d - b.d)[0];
    if (plot)
      return { kind: "water", label: t("text.water.plant"), plot: plot.index };
  }
  if (save.fishingQuest === sideStates.ACTIVE && distance(fishSpot) < 25)
    return { kind: "fish", label: t("text.cast.line") };
  return null;
}
