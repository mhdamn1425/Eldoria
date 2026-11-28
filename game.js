import { t, language, setLanguage, renderStatic } from "./i18n.js";
import { Trials, say } from "./trials.js";
import { initAnalytics } from "./analytics.js";
import {
  WEAPONS,
  WHETSTONE_PRICE,
  getWeapon,
  normalizeWeapons,
  getMaxHp,
} from "./weapons.js";
let trials;
renderStatic();
import {
  meals,
  seats,
  buffSpecs,
  POTION_SPEC,
  FOCUS_REGEN_PER_SEC,
  FOCUS_SURGE_BONUS_SEC,
  ATTACK_BUFF_MULT,
  mealPrice,
  potionPrice,
  normalizeBuffs,
  applyMealEffect,
  formatBuffTimer,
} from "./meals.js";
import { terrainBlocked } from "./collision.js";
import { makeTavern, roomEntry, roomExit, tavernDoor } from "./tavern.js";
import {
  extendSave,
  plantSpots,
  fishSpot,
  fishermanHome,
  nearbyActivity,
  journalSideQuests,
  sideStates,
  claimSideQuestReward,
  unlockIntel,
} from "./sidequests.js";
let tavern,
  activity,
  sideResult,
  seated = null,
  bite = null;
const foodArt = Object.fromEntries(
  meals.map((m) => {
    const img = new Image();
    img.src = "actors/" + m.id + ".png";
    return [m.id, img];
  }),
);
const fisherman = "fisherman";
const fishControls = () => document.getElementById("fishing");
import {
  face,
  makeVillagers,
  updateVillagers,
  villagerQuestBadge,
} from "./villagers.js";
let villagers = {};
const npcPos = (id) =>
  villagers[id] ? [villagers[id].x, villagers[id].y] : world.spots[id];
import {
  Combo,
  inAttack,
  drawTrail,
  applyCriticalSwing,
  applyDamageMultiplier,
} from "./combat.js";
import { hasImminentTrialThreat } from "./trials-enemies.js";
const dev =
  ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) &&
  new URLSearchParams(location.search).has("combat-test");
const telemetry = dev
  ? null
  : initAnalytics(() => ({
      state: s,
      mode,
      lang: language(),
      isMobile: touchDevice(),
      completed: mode === "victory" || Boolean(trials?.f?.crystal_restored),
    }));
const combo = new Combo();
const bursts = [];
const flashes = new Map();
const PERFECT_DODGE_WINDOW = 0.16;
const FOCUS_SURGE_DURATION = 1.5;
const FOCUS_DODGE_GAIN = 25;
let hitPause = 0,
  shake = 0,
  shakeTime = 0,
  focusSurgeUntil = 0,
  focusHudUntil = 0,
  potionUntil = 0,
  lastBuffKey = "",
  ending = null,
  victoryMotes = [],
  victoryStart = 0,
  victoryChimes = new Set(),
  velX = 0,
  velY = 0,
  comboStreak = 0,
  comboStreakUntil = 0,
  dialogSpeaker = null,
  cameraFocus = null,
  areaBannerReady = false,
  dodgePerfectTriggered = false,
  lastImpactCrit = false,
  sandbox,
  devTools;
import { makeWorld } from "./world.js";
import { makeActors } from "./actors.js";
import { MissionAudio } from "./audio.js";
const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  ctx = canvas.getContext("2d");
const touchDevice = () =>
  navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches;
if (touchDevice()) document.documentElement.classList.add("touch-device");
const audio = new MissionAudio(),
  key = "eldoria.mission1.v1",
  mixKey = "eldoria.mix.v1",
  qualityKey = "eldoria.quality.v1";
const defaultQuality = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  (touchDevice() && (navigator.hardwareConcurrency || 4) <= 4)
    ? "eco"
    : "high";
let quality = (() => {
  try {
    const saved = localStorage.getItem(qualityKey);
    if (saved === "eco" || saved === "high") return saved;
  } catch {}
  return defaultQuality();
})();
const isEco = () => quality === "eco";
function setQuality(q) {
  quality = q === "eco" ? "eco" : "high";
  try {
    localStorage.setItem(qualityKey, quality);
  } catch {}
}
function flashHud(kind) {
  const el = $("hud");
  if (!el || el.hidden) return;
  el.classList.remove("hit-flash", "heal-flash");
  void el.offsetWidth;
  el.classList.add(kind);
}
function showAreaBanner(name) {
  const el = $("areaBanner");
  if (!el || !name || mode !== "play" || touchDevice()) return;
  if ($("milestoneBanner")?.textContent) return;
  const kicker = trials?.map
    ? t("area.kickerDungeon")
    : s?.scene === "tavern"
      ? t("area.kickerTavern")
      : t("area.kickerVillage");
  el.innerHTML = "<small>" + kicker + "</small><strong>" + name + "</strong>";
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  el.onanimationend = () => {
    el.classList.remove("show");
    el.textContent = "";
  };
}
function showMilestone(title, subtitle = "") {
  const el = $("milestoneBanner");
  if (!el || mode !== "play") return;
  $("areaBanner").classList.remove("show");
  $("areaBanner").textContent = "";
  $("toast").textContent = "";
  noticeUntil = 0;
  el.innerHTML =
    "<small>" +
    t("milestone.kicker") +
    "</small><strong>" +
    title +
    "</strong>" +
    (subtitle ? "<span>" + subtitle + "</span>" : "");
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  el.onanimationend = () => {
    el.classList.remove("show");
    el.textContent = "";
  };
  sound("milestone");
}
function bumpComboBadge(swing) {
  comboStreak = elapsed <= comboStreakUntil ? comboStreak + 1 : 1;
  comboStreakUntil = elapsed + 1.65;
  const badge = $("comboBadge");
  if (!badge) return;
  const isFinisher = swing?.data?.pose === "finisher" || comboStreak >= 4;
  if (comboStreak < 2 && !isFinisher) {
    badge.textContent = "";
    return;
  }
  badge.textContent = isFinisher
    ? t("combo.finisher")
    : t("combo.hits", { count: comboStreak });
  badge.classList.toggle("finisher", isFinisher);
  badge.classList.remove("pop");
  void badge.offsetWidth;
  badge.classList.add("pop");
}
function focusCameraAt(x, y, seconds = 1.1) {
  cameraFocus = { x, y, until: elapsed + seconds };
}
function nativeFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement ||
    null
  );
}
function isFullscreen() {
  return Boolean(
    nativeFullscreenElement() ||
      document.documentElement.classList.contains("is-fullscreen"),
  );
}
function syncFullscreenUI() {
  const active = isFullscreen();
  for (const btn of document.querySelectorAll(".fs-btn")) {
    btn.setAttribute("aria-pressed", String(active));
    const label = active ? t("fullscreen.exit") : t("fullscreen.enter");
    btn.setAttribute("aria-label", label);
    const span = btn.querySelector("span");
    if (span) {
      span.textContent =
        btn.id === "hudFullscreen"
          ? active
            ? t("fullscreen.shortExit")
            : t("fullscreen.short")
          : label;
    }
  }
  if (world) resize();
}
async function toggleFullscreen() {
  const root = document.documentElement;
  const nativeEl = nativeFullscreenElement();
  if (nativeEl) {
    const exit =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.msExitFullscreen;
    try {
      await exit?.call(document);
    } catch {}
    root.classList.remove("is-fullscreen");
    syncFullscreenUI();
    if (mode === "play") toast(t("fullscreen.exitedToast"), 2);
    return;
  }
  if (root.classList.contains("is-fullscreen")) {
    root.classList.remove("is-fullscreen");
    syncFullscreenUI();
    if (mode === "play") toast(t("fullscreen.exitedToast"), 2);
    return;
  }
  const request =
    root.requestFullscreen ||
    root.webkitRequestFullscreen ||
    root.msRequestFullscreen;
  let enteredNative = false;
  if (request) {
    try {
      const promise =
        request === root.requestFullscreen
          ? root.requestFullscreen({ navigationUI: "hide" })
          : request.call(root);
      await promise;
      enteredNative = Boolean(nativeFullscreenElement());
    } catch {
      try {
        await request.call(root);
        enteredNative = Boolean(nativeFullscreenElement());
      } catch {}
    }
  }
  if (enteredNative) {
    root.classList.add("is-fullscreen");
    syncFullscreenUI();
    if (mode === "play") toast(t("fullscreen.enteredToast"), 2.4);
  } else {
    // Graceful fallback for mobile browsers without native Fullscreen API (e.g. iPhone Safari)
    root.classList.add("is-fullscreen");
    try {
      window.scrollTo(0, 1);
    } catch {}
    syncFullscreenUI();
    if (mode === "play") toast(t("fullscreen.unsupportedToast"), 2.4);
  }
}
for (const ev of [
  "fullscreenchange",
  "webkitfullscreenchange",
  "msfullscreenchange",
]) {
  document.addEventListener(ev, () => {
    if (!nativeFullscreenElement())
      document.documentElement.classList.remove("is-fullscreen");
    else document.documentElement.classList.add("is-fullscreen");
    syncFullscreenUI();
  });
}
window.addEventListener("resize", () => {
  if (world) resize();
});
window.addEventListener("orientationchange", () => {
  setTimeout(() => {
    if (world) resize();
  }, 150);
});
queueMicrotask(syncFullscreenUI);
const names = () => ({
  gardener: t("text.village.gardener"),
  fisherman: t("text.fisher.bram"),
  courier: t("text.forest.courier"),
  elder: t("text.elder.rowan"),
  knight: t("text.sir.aldric"),
  wizard: t("text.wizard.elric"),
  mira: t("text.mira"),
  kael: t("text.kael"),
  player: t("text.adventurer"),
});
const stages = [
  "INTRO",
  "MOVE_TUTORIAL",
  "MEET_ELDER",
  "TRAIN_WITH_ALDRIC",
  "VISIT_WIZARD",
  "GO_TO_FOREST_GATE",
  "MISSION_1_COMPLETE",
];
const goals = () => [
  t("text.the.missing.crystal"),
  t("text.walk.five.tiles"),
  t("text.find.the.village.elder"),
  t("text.find.sir.aldric"),
  t("quest.visitWizard"),
  t("text.go.to.the.northern.forest.gate"),
  t("text.mission.complete"),
];
const hints = () => [
  "",
  t("text.follow.the.path.north.from.the.southern.entrance"),
  t("text.rowan.waits.beside.the.central.well"),
  t("text.the.training.yard.is.southwest.of.the.square"),
  t("text.follow.the.northeast.path.to.the.teal.roofed.cottage"),
  t("text.follow.the.central.path.north.to.whispering.forest"),
  t("text.the.way.to.whispering.forest.is.open"),
];
const targetKeys = [null, null, "elder", "knight", "wizard", "gate", null];
const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const keys = new Set(),
  joy = [0, 0],
  particles = [];
let world,
  drawActor,
  s,
  mode = "menu",
  overlay = "",
  dialog = null,
  elapsed = 0,
  lastFrame = 0,
  sceneStart = 0,
  noticeUntil = 0;
let cx = 640,
  cy = 500,
  facing = "up",
  action = "idle",
  actionStart = 0,
  dodgeTime = -10,
  dash = [0, 0],
  warning = null,
  lastSave = 0;
const crystal = new Image();
crystal.src = "actors/crystal.png";
const gold = new Image();
gold.src = "actors/gold.png";
const fishIcon = new Image();
fishIcon.src = "actors/fish.png";
const coins = [568, 874];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  distance = (x, y, p) => Math.hypot(x - p[0], y - p[1]);
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    if(k===key) queueMicrotask(()=>{if(mode==="menu")popup("save-error","<h2>"+say("Simpanan tidak dapat dibaca","Save could not be read")+"</h2><p>"+say("Semak storan pelayar sebelum memulakan permainan baharu.","Check browser storage before starting a new game.")+"</p>",[[t("text.close"),closeModal]])});
    return null;
  }
}
function write(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    if(k===key) toast(say("Simpanan gagal. Benarkan storan atau kosongkan ruang.", "Save failed. Allow browser storage or free some space."), 7);
  }
}
let externalSave=false;
window.addEventListener("storage",event=>{
  if(event.key!==key || mode==="menu" || !s)return;
  externalSave=true;
  popup("save-conflict","<h2>"+say("Simpanan berubah","Save changed")+"</h2><p>"+say("Tab lain telah menyimpan kemajuan. Pilih kemajuan yang hendak digunakan.","Another tab saved progress. Choose which session to keep.")+"</p>",[
    [say("Muat tab lain","Load other save"),()=>{externalSave=false;begin(true)}],
    [say("Kekalkan sesi ini","Keep this session"),()=>{externalSave=false;closeModal();save()}]
  ]);
});
function save() {
  if (!externalSave && !dev && s && mode !== "menu") write(key, s.hp<=0 ? {...s,hp:1,retry_pending:true} : s);
}
function newState() {
  return extendSave({
    stage: 0,
    x: world.spots.spawn[0],
    y: world.spots.spawn[1],
    moved: 0,
    hp: 100,
    mana: 60,
    potions: 0,
    gold: 0,
    sword: false,
    reward: false,
    foundCoin: false,
    training: "talk",
    hits: 0,
    gate: false,
  });
}
function restore() {
  const v = read(key);
  return v &&
    Number.isInteger(v.stage) &&
    v.stage >= 0 &&
    v.stage < stages.length &&
    Number.isFinite(v.x) &&
    Number.isFinite(v.y)
    ? extendSave(v)
    : null;
}
function sound(k) {
  audio.play(k).catch(() => {});
}
function music(k) {
  audio.setScene(k).catch(() => {});
}
function unlock() {
  audio.unlock().catch(() => {});
}
Object.assign(audio, read(mixKey) || {});
function storeMix() {
  audio.mix();
  write(mixKey, { music: audio.music, sfx: audio.sfx, muted: audio.muted });
  document.querySelector(".sound span").textContent = audio.muted
    ? t("text.sound.off")
    : t("text.sound.on");
}
storeMix();
for (const event of ["pointerdown", "pointerup", "keydown"])
  document.addEventListener(
    event,
    () => {
      if (audio.ctx?.state !== "running") unlock();
    },
    { capture: true },
  );
document.addEventListener("pointerover", (e) => {
  if (e.pointerType === "mouse" && e.target.closest("button:not(:disabled)"))
    sound("hover");
});
document.addEventListener("click", (e) => {
  if (e.target.closest("button:not(:disabled)")) sound("click");
});
function toast(msg, secs = 2.4) {
  if ($("areaBanner")) {
    $("areaBanner").classList.remove("show");
    $("areaBanner").textContent = "";
  }
  if ($("milestoneBanner")) {
    $("milestoneBanner").classList.remove("show");
    $("milestoneBanner").textContent = "";
  }
  $("toast").textContent = msg;
  noticeUntil = elapsed + secs;
}
function setAction(a) {
  if (action !== a) {
    action = a;
    actionStart = elapsed;
  }
}
function stage(n) {
  s.stage = n;
  save();
  hud();
  telemetry?.ping(true);
}
function practicing() {
  return s.scene === "village" && (s.stage === 3 || s.practice);
}
function objective() {
  if (!sandbox && s.stage===6 && trials) return trials.objective();
  if (sandbox)
    return sandbox.enemy.hp
      ? t("text.test.the.four.hit.combo")
      : sandbox.loot
        ? t("text.collect.dropped.loot")
        : t("text.arena.cleared");
  if (practicing() && s.training === "hit")
    return (
      t("training.swordInstruction") +
      "<br>" +
      t("training.hitProgress", { count: s.hits })
    );
  if (practicing() && s.training === "dodge")
    return (
      t("training.dodgeInstruction") +
      "<br>" +
      t("training.hitProgress", { count: 3 })
    );
  return goals()[s.stage];
}
function hud() {
  if (!s) return;
  if (!Number.isFinite(s.mana)) s.mana = 60;
  s.buffs = normalizeBuffs(s.buffs);
  const maxHp = getMaxHp(s);
  s.hp = clamp(Math.round(s.hp || 0), 0, maxHp);
  const focusValue = Math.floor(clamp(s.mana, 0, 100));
  $("hp").textContent =
    t("text.hp") + " " + s.hp + (maxHp > 100 ? "/" + maxHp : "");
  $("hp").previousElementSibling.style.right =
    Math.max(0, Math.round(100 - (s.hp / maxHp) * 100)) + "%";
  const mp = $("mana");
  if (mp) {
    mp.textContent = t("hud.focus") + " " + focusValue;
    if (mp.previousElementSibling)
      mp.previousElementSibling.style.right = 100 - focusValue + "%";
  }
  const quick = $("quickPotion");
  if (quick) {
    quick.textContent = "×" + (s.potions || 0);
    quick.classList.toggle("empty", !s.potions);
    quick.setAttribute(
      "aria-label",
      t("text.health.potion") + (s.potions || 0),
    );
  }
  const touchPot = $("touchPotion");
  if (touchPot) {
    const countEl = touchPot.querySelector(".pad-count");
    if (countEl) countEl.textContent = "×" + (s.potions || 0);
    else touchPot.textContent = "×" + (s.potions || 0);
    touchPot.classList.toggle("empty", !s.potions);
    touchPot.setAttribute(
      "aria-label",
      t("text.health.potion") + (s.potions || 0),
    );
  }
  renderBuffHud(true);
  $("stats").title =
    t("text.gold") + " " + s.gold + " · " + t("hud.focus") + " " + focusValue;
  $("hud").classList.toggle(
    "training-hud",
    practicing() && ["hit", "dodge"].includes(s.training),
  );
  $("objective").innerHTML =
    (sandbox
      ? "<small>" + t("text.combat.test") + " "
      : "<small>" + (trials?.active?say("UJIAN KRISTAL ·","THE CRYSTAL TRIALS ·"):t("hud.questTitle")) + " ") +
    s.gold +
    (" " + t("hud.goldUnit") + "</small>") +
    objective();
}
function renderBuffHud(force = false) {
  const host = $("buffs");
  if (!host || !s) return;
  const active = Object.values(buffSpecs)
    .map((spec) => ({ spec, left: s.buffs?.[spec.id] || 0 }))
    .filter((entry) => entry.left > 0);
  const key =
    language() +
    "|" +
    active.map((e) => e.spec.id + ":" + Math.ceil(e.left)).join(",");
  if (!force && key === lastBuffKey) return;
  lastBuffKey = key;
  host.replaceChildren();
  for (const { spec, left } of active) {
    const chip = document.createElement("div");
    chip.className =
      "buff-chip " +
      (spec.id === "focusRegen" ? "focus" : "attack") +
      (left <= 15 ? " low" : "");
    chip.title = spec.label + " · " + formatBuffTimer(left);
    const img = document.createElement("img");
    img.src = spec.icon;
    img.alt = "";
    const name = document.createElement("span");
    name.textContent = spec.shortLabel;
    const timer = document.createElement("span");
    timer.className = "buff-time";
    timer.textContent = formatBuffTimer(left);
    chip.append(img, name, timer);
    host.append(chip);
  }
}
function inActiveCombat() {
  return Boolean(
    (trials?.active && trials.foes.some((e) => e.hp > 0)) ||
      sandbox?.enemy?.hp > 0,
  );
}
function mealSummaryText(result) {
  const parts = [];
  if (result.recovered > 0) parts.push(t("item.hpGain") + result.recovered);
  if (result.focusGained > 0)
    parts.push(t("hud.focus") + " +" + result.focusGained);
  if (result.buff)
    parts.push(
      t("buff.timerTag", {
        label: result.buff.shortLabel,
        time: formatBuffTimer(result.buff.duration),
      }),
    );
  return parts.length ? parts.join(" · ") : t("text.hp.is.full");
}
function usePotion(fromBag = false) {
  if (mode !== "play" || !s) return;
  if (!fromBag && (overlay || dialog || activity || sideResult || seated))
    return;
  if (!fromBag && elapsed < potionUntil) return;
  if (!s.potions) {
    sound("unavailable");
    toast(t("potion.empty"), 2);
    return;
  }
  const maxHp = getMaxHp(s);
  if (s.hp >= maxHp) {
    sound("unavailable");
    toast(t("text.hp.is.full"), 2);
    return;
  }
  const healed = Math.min(POTION_SPEC.hp, maxHp - s.hp);
  s.hp += healed;
  s.potions--;
  potionUntil = elapsed + POTION_SPEC.cooldown;
  burst(s.x, s.y - 12, "#8ef5a8", 14);
  particles.push({
    x: Math.round(s.x),
    y: Math.round(s.y - 22),
    t: elapsed,
    label: "+" + healed + " HP",
    color: "#8ef5a8",
    size: 12,
    life: 0.9,
  });
  sound("potion");
  flashHud("heal-flash");
  save();
  hud();
  toast(t("potion.used", { hp: healed, left: s.potions }), 2.5);
  if (fromBag) bag();
}
function eatMealFromBag(meal) {
  if (!s || !s.food[meal.id]) return;
  if (inActiveCombat()) {
    sound("unavailable");
    toast(t("meal.combatBlocked"), 3);
    return;
  }
  s.food[meal.id]--;
  const result = applyMealEffect(s, meal);
  burst(s.x, s.y - 12, result.buff ? "#7cffe0" : "#ffd88a", 12);
  sound(result.buff ? "buff" : "eat");
  flashHud("heal-flash");
  save();
  hud();
  bag();
  toast(
    t("buff.activeToast", {
      meal: meal.name,
      summary: mealSummaryText(result),
    }),
    3.5,
  );
}
function updateBuffs(dt) {
  if (!s?.buffs) return;
  let manaHudDirty = false;
  let expired = null;
  for (const id of Object.keys(buffSpecs)) {
    const left = s.buffs[id] || 0;
    if (left <= 0) continue;
    const next = Math.max(0, left - dt);
    s.buffs[id] = next;
    if (id === "focusRegen" && s.mana < 100) {
      const before = Math.floor(s.mana);
      s.mana = Math.min(100, s.mana + FOCUS_REGEN_PER_SEC * dt);
      if (Math.floor(s.mana) !== before) manaHudDirty = true;
    }
    if (next === 0) expired = buffSpecs[id];
  }
  if (expired) {
    toast(t("buff.expired", { name: expired.label }), 2.5);
    hud();
  } else if (manaHudDirty) {
    hud();
  } else {
    renderBuffHud();
  }
}
function resetInput() {
  keys.clear();
  joy.fill(0);
  $("stick").firstElementChild.style.transform = "";
}
function closeModal() {
  overlay = "";
  $("shade").hidden = true;
  resetInput();
}
function popup(name, html, actions = []) {
  overlay = name;
  $("modal").dataset.panel = name;
  resetInput();
  $("shade").hidden = false;
  $("modal").innerHTML = html;
  for (const [label, handler] of actions) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = handler;
    $("modal").append(b);
  }
}
function home() {
  save();
  telemetry?.endSession();
  seated = bite = null;
  lastBuffKey = "";
  $("buffs")?.replaceChildren();
  document.body.classList.remove("seated");
  $("dining").hidden = true;
  closeModal();
  activity = sideResult = null;
  fishControls().hidden = true;
  dialog = null;
  $("dialog").hidden = true;
  $("cover").hidden = false;
  $("cinema").hidden = true;
  $("victory").hidden = true;
  $("victory").classList.remove("entering");
  $("areaBanner").textContent = "";
  $("milestoneBanner").textContent = "";
  $("comboBadge").textContent = "";
  ending = null;
  velX = velY = 0;
  comboStreak = 0;
  cameraFocus = null;
  dialogSpeaker = null;
  areaBannerReady = false;
  $("hud").hidden = true;
  mode = "menu";
  music("menu");
  $("load").disabled = !restore();
}
function help(firstTime = false) {
  const isTouch = touchDevice();
  const rows = isTouch
    ? [
        ["JOY", "", say("Gerakkan karakter (kiri bawah)", "Move hero (bottom-left)")],
        ["×", "x", say("Serang musuh & kombo pedang", "Attack enemies & sword combo")],
        ["□", "sq", say("Elak serangan musuh", "Dodge incoming attacks")],
        ["○", "cir", say("Interaksi NPC, ambil/letak kristal & masuk portal", "Talk to NPCs, collect/place crystal & enter portals")],
        ["△", "tri", say("Minum Ramuan Kesihatan", "Drink Health Potion")],
      ]
    : [
        ["WASD", "", say("Gerak · Shift untuk berlari", "Move · Hold Shift to run")],
        ["SPC", "x", say("Serang (Space / J / Klik)", "Attack (Space / J / Click)")],
        ["K", "sq", say("Elak (K / Q)", "Dodge (K / Q)")],
        ["E", "cir", say("Interaksi NPC, kristal & portal", "Interact with NPCs, crystals & portals")],
        ["R", "tri", say("Minum Ramuan · M Peta Mini", "Drink Potion · M Mini-map")],
      ];
  const html =
    "<h2>" +
    t("text.how.to.play") +
    "</h2>" +
    '<div class="guide-grid">' +
    rows
      .map(
        ([k, cls, desc]) =>
          '<div class="guide-row"><span class="guide-key ' +
          cls +
          '">' +
          k +
          "</span><span>" +
          desc +
          "</span></div>",
      )
      .join("") +
    "</div>" +
    '<p class="guide-tip">' +
    say(
      "Petunjuk: Ikut anak panah emas dekat karakter & Peta Mini di kanan atas. Bila dekat NPC, kristal atau portal, paparan [" +
        (isTouch ? "○" : "E") +
        "] akan muncul di atasnya!",
      "Tip: Follow the golden arrow around your hero & the top-right Mini-map. When near NPCs, crystals, or portals, a [" +
        (isTouch ? "○" : "E") +
        "] prompt appears above them!",
    ) +
    "</p>";
  popup(
    "help",
    html,
    [
      [
        firstTime ? say("Faham, Mula!", "Got it, Let's Go!") : t("text.back"),
        closeModal,
      ],
    ],
  );
}
const GUIDE_KEY = "eldoria.seenControls.v2";
function maybeShowControlGuide() {
  if (dev) return;
  try {
    if (localStorage.getItem(GUIDE_KEY)) return;
    localStorage.setItem(GUIDE_KEY, "1");
  } catch {}
  help(true);
}
function settings() {
  const back = mode === "play" ? pause : closeModal;
  popup(
    "settings",
    "<h2>" +
      t("text.settings") +
      "</h2>" +
      ["music", "sfx"]
        .map(
          (k) =>
            "<label>" +
            (k === "music" ? t("text.music") : t("text.sound.effects")) +
            ' <input aria-label="' +
            (k === "music" ? t("text.music") : t("text.sound.effects")) +
            '" type="range" min="0" max="100" value="' +
            Math.round(audio[k] * 100) +
            '" id="vol-' +
            k +
            '"></label>',
        )
        .join("") +
      ("<label>" +
        t("text.mute.audio") +
        " " +
        '<input type="checkbox" id="muted">' +
        "</label>"),
    [[t("text.back"), back]],
  );
  const group = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = "Bahasa / Language";
  group.append(legend);
  for (const [code, label] of [
    ["ms", "Bahasa Melayu"],
    ["en", "English"],
  ]) {
    const b = document.createElement("button");
    b.textContent = label;
    b.setAttribute("aria-pressed", language() === code);
    b.onclick = () => {
      setLanguage(code);
      renderStatic();
      syncFullscreenUI();
      storeMix();
      if (s) {
        hud();
        updatePrompt();
        updateLocation();
        if (seated) dining();
      }
      $("toast").textContent = "";
      settings();
    };
    group.append(b);
  }
  $("modal").insertBefore(group, $("modal").lastElementChild);
  const gfx = document.createElement("fieldset");
  const gfxLegend = document.createElement("legend");
  gfxLegend.textContent = t("settings.graphics");
  gfx.append(gfxLegend);
  for (const [code, label] of [
    ["high", t("settings.qualityHigh")],
    ["eco", t("settings.qualityEco")],
  ]) {
    const b = document.createElement("button");
    b.textContent = label;
    b.setAttribute("aria-pressed", quality === code);
    b.onclick = () => {
      setQuality(code);
      settings();
    };
    gfx.append(b);
  }
  $("modal").insertBefore(gfx, $("modal").lastElementChild);
  for (const k of ["music", "sfx"])
    $("vol-" + k).oninput = (e) => {
      audio[k] = +e.target.value / 100;
      storeMix();
    };
  $("muted").checked = audio.muted;
  $("muted").onchange = (e) => {
    audio.muted = e.target.checked;
    storeMix();
  };
}
function credits() {
  popup(
    "credits",
    `<h2>${t("creator.heading")}</h2>
     <div class="studio-plaque">
       <img src="ui/studio-crown.png" width="64" height="40" alt="">
       <strong>RETRO PIXEL STUDIO</strong>
       <p>${t("creator.role")}</p>
     </div>
     <p class="studio-title">Fantasy Village Adventure: The Lost Crystal of Eldoria</p>
     <p class="studio-rights">© 2026 Retro Pixel Studio<br>${t("creator.rights")}</p>`,
    [[t("text.back"), closeModal]],
  );
}
function pause() {
  if (mode !== "play" || dialog) return;
  popup(
    "pause",
    "<h2>" + t("text.paused") + "</h2>" + "<p>" + objective() + "</p>",
    [
      [t("text.resume"), closeModal],
      [
        isFullscreen() ? t("fullscreen.exit") : t("fullscreen.enter"),
        () => {
          toggleFullscreen().then(() => {
            if (overlay === "pause") pause();
          });
        },
      ],
      [t("text.settings"), settings],
      [t("text.how.to.play"), () => help(false)],
      [t("text.main.menu"), home],
    ],
  );
}
function bag() {
  popup(
    "bag",
    "<h2>" +
      t("text.inventory") +
      "</h2>" +
      "<p>" +
      t("inventory.goldLabel") +
      " " +
      s.gold +
      ("</p>" +
        '<div class="slots" id="slots">' +
        "</div>" +
        '<p id="itemInfo">' +
        t("text.select.an.item.to.inspect.it") +
        "</p>"),
    [[t("text.close"), closeModal]],
  );
  const items = meals
    .filter((m) => s.food[m.id])
    .map((m) => [m.id, m.name + " ×" + s.food[m.id], m.detail, m]);
  if (s.potions)
    items.push([
      "potion",
      t("text.health.potion") + s.potions,
      t("potion.detailCombat"),
    ]);
  if (trials?.heart.currently_carried) items.push(["crystal",say("Kristal Eldoria","Heart of Eldoria"),say("Bawa ke altar di telaga.","Return it to the altar by the well.")]);
  if (s.sword) {
    const eq = getWeapon(s.weapon);
    items.push(["sword", eq.name, eq.desc]);
  }
  for (let i = 0; i < 16; i++) {
    const item = items[i],
      b = document.createElement("button");
    if (item) {
      const qty =
        item[0] === "potion"
          ? s.potions
          : item[3]
            ? s.food[item[0]]
            : "";
      b.innerHTML =
        '<img src="actors/' +
        item[0] +
        '.png" alt="' +
        item[1] +
        '">' +
        qty;
      b.onclick = () => {
        $("itemInfo").textContent = item[1] + " · " + item[2];
        if (item[0] === "potion") {
          const maxHp = getMaxHp(s);
          const use = document.createElement("button");
          use.textContent =
            s.hp >= maxHp ? t("text.hp.is.full") : t("text.drink");
          use.disabled = s.hp >= maxHp;
          use.onclick = () => usePotion(true);
          $("itemInfo").append(use);
        } else if (item[3]) {
          const meal = item[3];
          const blockedCombat = inActiveCombat();
          const use = document.createElement("button");
          use.textContent = blockedCombat
            ? t("meal.combatBlocked")
            : t("tavern.eatFood");
          use.disabled = blockedCombat;
          use.onclick = () => eatMealFromBag(meal);
          $("itemInfo").append(use);
        }
      };
    } else {
      b.disabled = true;
      b.ariaLabel = t("text.empty.slot");
    }
    $("slots").append(b);
  }
}
function journal() {
  popup(
    "journal",
    "<h2>" +
      t("text.quest.journal") +
      "</h2>" +
      "<h3>" +
      t("text.the.missing.crystal") +
      "</h3>" +
      "<p>" +
      objective() +
      "</p><p>" +
      (trials?.active ? trials.label : hints()[s.stage]) +
      ("</p>" + "<small>" + t("text.completed") + "</small>" + "<ul>") +
      goals()
        .slice(1, s.stage)
        .map((v) => "<li>" + v + "</li>")
        .join("") +
      "</ul>" +
      journalSideQuests(s),
    [[t("text.close"), closeModal]],
  );
}
$("new").onclick = () => {
  if (!dev && restore()) {
    popup(
      "restart",
      "<h2>" +
        t("text.start.again") +
        "</h2>" +
        "<p>" +
        t("text.a.new.journey.replaces.your.saved.mission") +
        "</p>",
      [
        [t("text.keep.save"), closeModal],
        [t("menu.newGame"), () => begin(false)],
      ],
    );
  } else begin(false);
};
$("load").onclick = () => begin(true);
$("load").disabled = !restore();
$("settings").onclick = settings;
$("help").onclick = help;
$("credits").onclick = credits;
document.querySelector(".sound").onclick = () => {
  audio.muted = !audio.muted;
  storeMix();
};
async function begin(existing) {
  if (!world) $("loading").hidden = false;
  try {
    await ready;
  } catch {
    $("loading").hidden = true;
    popup(
      "error",
      "<h2>" +
        t("text.village.could.not.load") +
        "</h2>" +
        "<p>" +
        t("text.reload.the.page.to.retry.the.game.assets") +
        "</p>",
      [[t("text.reload"), () => location.reload()]],
    );
    return;
  }
  $("loading").hidden = true;
  // Pre-warm Tavern assets quietly in the background for instant door transitions.
  setTimeout(() => loadTavern().catch(() => {}), 1400);
  closeModal();
  s = existing && !dev ? restore() : newState();
  if (!s) return;
  telemetry?.startSession(s);
  trials = new Trials(s,{
    commit:()=>{save();hud()}, sound, blocked, move:moveEntity, draw:drawActor,
    paused:()=>Boolean(overlay || dialog || mode!=="play"),
    fx:(x,y)=>{
      burst(x,y-10,"#9fece4",18);
      focusCameraAt(x,y-10,0.85);
    },
    hit:(x,y,n)=>{
      const isCrit = Boolean(lastImpactCrit || combo.current?.crit);
      burst(x,y-15,isCrit?"#fff0a6":"#ffd696",isCrit?14:8);
      spawnDamageNumber(x,y-18,n,isCrit);
      bumpComboBadge(combo.current);
      sound("enemyHit");
    },
    kill:(e)=>{
      s.enemiesDefeated=(s.enemiesDefeated||0)+1;
      telemetry?.ping();
      if(e){
        burst(e.x,e.y-14,e.boss?"#ffe48c":"#9fece4",e.boss?24:14);
        if(e.boss){
          triggerShake(3,0.22);
          showMilestone(t("milestone.bossTitle"),t("milestone.bossSub"));
        }
      }
    },
    restore:(altarPos,subtitle)=>{
      startEndingCinematic(altarPos,subtitle);
    },
    milestone:(roomName)=>{
      showMilestone(t("milestone.roomTitle"),roomName);
    },
    story:(words,modal,title)=>{
      if(!modal){toast(words,4);return}
      if(trials.heart.currently_carried && trials.index===3){
        const heart=trials.objects.find(o=>o.kind==="quest_item");if(heart)[cx,cy]=heart.p;
      }
      popup("crystal-story","<h2>"+(trials.f.crystal_restored?say("Eldoria Dipulihkan","Eldoria Restored"):title)+"</h2><p>"+words+"</p>",[[t("text.continue"),closeModal]]);
    },
    arrive:()=>{
      cx=s.x;cy=s.y;combo.reset();resetInput();setAction("idle");lastArea="";warning=null;
      focusSurgeUntil=0;shakeTime=0;shake=0;dodgePerfectTriggered=false;lastImpactCrit=false;
      setupVillagers();
      $("game").classList.remove("door-fade");void $("game").offsetWidth;$("game").classList.add("door-fade");
    },
    damage:(n,dx,dy)=>{
      if(mode!=="play")return;
      const sinceDodge = elapsed - dodgeTime;
      if(sinceDodge < .26){
        if(!dodgePerfectTriggered && sinceDodge <= PERFECT_DODGE_WINDOW) triggerPerfectDodge();
        return;
      }
      if(elapsed<hurtUntil)return;
      s.hp=Math.max(0,s.hp-n);hurtUntil=elapsed+.55;moveEntity(s,dx,dy);
      burst(s.x,s.y-12,"#ef8f7c");
      spawnDamageNumber(s.x,s.y-20,n,false,"#ff7b70");
      triggerShake(2,0.11);
      flashHud("hit-flash");
      sound("enemyHit");hud();
      if(s.hp){save();return}
      mode="defeat";resetInput();combo.reset();
      popup("defeat","<h2>"+t("text.you.have.fallen")+"</h2><p>"+say("Cuba semula dari pusat pemeriksaan.","Retry from your last checkpoint.")+"</p>",[
        [t("text.retry"),()=>{closeModal();mode="play";trials.recover(true);hurtUntil=elapsed+1;focusSurgeUntil=0;enterWorld(false)}],
        [t("text.main.menu"),()=>{trials.recover(true);home()}]
      ]);
    }
  });
  if(trials.active) trials.recover(Boolean(s.retry_pending));
  delete s.retry_pending;
  resetInput();
  seated = bite = null;
  document.body.classList.remove("seated");
  $("dining").hidden = true;
  warning = null;
  particles.length = 0;
  facing = "up";
  dodgeTime = -10;
  combo.reset();
  activity = sideResult = null;
  bursts.length = 0;
  flashes.clear();
  hitPause = 0;
  shake = 0;
  shakeTime = 0;
  focusSurgeUntil = 0;
  focusHudUntil = 0;
  potionUntil = 0;
  lastBuffKey = "";
  ending = null;
  $("victory").hidden = true;
  $("victory").classList.remove("entering");
  dodgePerfectTriggered = false;
  lastImpactCrit = false;
  fishControls().hidden = true;
  if (s.scene === "tavern") {
    try {
      await loadTavern();
    } catch {
      popup(
        "error",
        "<h2>" +
          t("text.tavern.could.not.load") +
          "</h2>" +
          "<p>" +
          t("text.your.saved.location.is.still.available.reload.to.retry") +
          "</p>",
        [[t("text.reload"), () => location.reload()]],
      );
      return;
    }
  }
  setupVillagers();
  if (blocked(s.x, s.y))
    [s.x, s.y] = s.scene === "tavern" ? roomEntry : world.spots.spawn;
  if (dev) {
    devTools = await import("./sandbox.js");
    sandbox = await devTools.makeSandbox();
    villagers = {};
    window.combatSnapshot = () =>
      structuredClone({
        player: s,
        enemy: sandbox.enemy,
        swing: combo.current,
        loot: sandbox.loot,
      });
    Object.assign(s, { x: 545, y: 530, stage: 2 });
  }
  action = "idle";
  actionStart = elapsed;
  sceneStart = elapsed;
  velX = velY = 0;
  comboStreak = 0;
  comboStreakUntil = 0;
  cameraFocus = null;
  dialogSpeaker = null;
  areaBannerReady = false;
  $("areaBanner").textContent = "";
  $("milestoneBanner").textContent = "";
  $("comboBadge").textContent = "";
  $("cover").hidden = true;
  cx = s.x;
  cy = s.y;
  if (s.stage === 0) {
    mode = "intro";
    music("opening");
    save();
    $("cinema").hidden = false;
    $("cinema").querySelector("p").textContent = t(
      "text.for.generations.the.heart.of.eldoria.protected.our.village",
    );
    sound("crystal");
  } else if (s.stage === 6 && !s.returnedToVillage && !trials.active) {
    mode = "play";
    finish(false);
  } else enterWorld(false);
}
function enterWorld(arrival) {
  mode = "play";
  $("cinema").hidden = true;
  $("hud").hidden = false;
  music(s.scene === "tavern" ? "tavern" : "village");
  if (arrival) {
    stage(1);
    cy = s.y - 105;
    maybeShowControlGuide();
  }
  hud();
  save();
}
$("skip").onclick = () => {
  if (mode === "ending") showVictoryScreen();
  else enterWorld(true);
};
function formatAdventureTime(seconds) {
  const total = Math.max(0, Math.round(seconds || 0));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  return hrs > 0 ? hrs + ":" + mm + ":" + ss : mm + ":" + ss;
}
function startEndingCinematic(altarPos, subtitle) {
  closeModal();
  resetInput();
  combo.reset();
  seated = bite = activity = sideResult = dialog = null;
  document.body.classList.remove("seated");
  $("dining").hidden = true;
  $("dialog").hidden = true;
  fishControls().hidden = true;
  $("hud").hidden = true;
  $("victory").hidden = true;
  $("victory").classList.remove("entering");
  s.scene = "village";
  s.x = 664;
  s.y = 526;
  facing = "left";
  setAction("idle");
  setupVillagers();
  mode = "ending";
  ending = {
    start: elapsed,
    altar: altarPos || [628, 524],
    subtitle:
      subtitle ||
      say(
        "Cahaya Kristal Eldoria telah kembali. Terima kasih kerana menyelamatkan kampung kami!",
        "The Heart of Eldoria shines again. Thank you for saving our village!",
      ),
    cues: new Set(),
  };
  $("cinema").hidden = false;
  $("cinema").querySelector("p").textContent = say(
    "Permata Eldoria kembali bersinar di atas altar...",
    "The Heart of Eldoria awakens upon the ancient altar...",
  );
  sound("crystal");
  sound("victoryRise");
  music("victory");
  save();
  telemetry?.ping(true);
}
function seedVictoryMotes() {
  victoryMotes = Array.from({ length: 48 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    speed: 0.035 + (i % 7) * 0.012,
    drift: 0.008 + (i % 5) * 0.004,
    phase: i * 1.17,
    size: i % 5 === 0 ? 2 : 1,
    gold: i % 4 !== 0,
  }));
}
function populateVictoryStats() {
  const stats = trials?.victoryStats?.() || {
    questsDone: 9,
    questsTotal: 11,
    playTime: Math.round(s?.playTime || 0),
    enemiesDefeated: s?.enemiesDefeated || 0,
  };
  $("vstat-quests").textContent = stats.questsDone + " / " + stats.questsTotal;
  $("vstat-time").textContent = formatAdventureTime(stats.playTime);
  $("vstat-enemies").textContent = String(stats.enemiesDefeated);
}
function showVictoryScreen() {
  if (mode === "victory") return;
  mode = "victory";
  ending = null;
  victoryStart = elapsed;
  victoryChimes = new Set();
  seedVictoryMotes();
  $("cinema").hidden = true;
  $("hud").hidden = true;
  populateVictoryStats();
  renderStatic();
  const screen = $("victory");
  screen.classList.remove("entering");
  screen.hidden = false;
  void screen.offsetWidth;
  screen.classList.add("entering");
  music("victory");
  save();
  telemetry?.ping(true);
}
function renderVictoryFx(dt) {
  const fx = $("victoryFx");
  if (!fx || fx.closest("[hidden]")) return;
  const cw = Math.max(1, Math.round(fx.clientWidth / 3));
  const ch = Math.max(1, Math.round(fx.clientHeight / 3));
  if (fx.width !== cw || fx.height !== ch) {
    fx.width = cw;
    fx.height = ch;
  }
  const fctx = fx.getContext("2d");
  fctx.imageSmoothingEnabled = false;
  fctx.clearRect(0, 0, cw, ch);
  const t = elapsed - victoryStart;
  // Staggered golden chimes matching the 3 victory star pop-ins
  for (const [idx, at] of [
    [1, 0.38],
    [2, 0.54],
    [3, 0.7],
  ]) {
    if (t >= at && !victoryChimes.has(idx)) {
      victoryChimes.add(idx);
      sound("starChime");
    }
  }
  // Radiant golden-aqua medieval rays behind the crystal crest
  const rx = Math.round(cw * 0.5);
  const ry = Math.round(ch * 0.24);
  const glow = fctx.createRadialGradient(rx, ry, 4, rx, ry, Math.max(cw, ch) * 0.42);
  glow.addColorStop(0, "rgba(255, 238, 165, 0.36)");
  glow.addColorStop(0.35, "rgba(124, 255, 224, 0.14)");
  glow.addColorStop(1, "rgba(255, 226, 130, 0)");
  fctx.fillStyle = glow;
  fctx.fillRect(0, 0, cw, ch);
  fctx.save();
  fctx.translate(rx, ry);
  for (let i = 0; i < 12; i++) {
    const a = t * 0.14 + (i * Math.PI) / 6;
    const len = Math.max(cw, ch) * (i % 2 ? 0.48 : 0.34);
    fctx.fillStyle =
      i % 2 ? "rgba(255, 226, 138, 0.08)" : "rgba(138, 247, 230, 0.06)";
    fctx.beginPath();
    fctx.moveTo(0, 0);
    fctx.lineTo(Math.cos(a - 0.06) * len, Math.sin(a - 0.06) * len);
    fctx.lineTo(Math.cos(a + 0.06) * len, Math.sin(a + 0.06) * len);
    fctx.closePath();
    fctx.fill();
  }
  fctx.restore();
  // Floating golden embers & crystal sparkles
  for (const m of victoryMotes) {
    m.y -= m.speed * dt;
    if (m.y < -0.04) {
      m.y = 1.04;
      m.x = (m.x + 0.37) % 1;
    }
    const px = Math.round((m.x + Math.sin(t * 1.3 + m.phase) * m.drift) * cw);
    const py = Math.round(m.y * ch);
    const twinkle = Math.sin(t * 5 + m.phase) > 0.35;
    fctx.fillStyle = m.gold
      ? twinkle
        ? "#fff4bd"
        : "#f0c464"
      : twinkle
        ? "#cffff5"
        : "#7ad9cb";
    fctx.fillRect(px, py, m.size, m.size);
    if (twinkle && m.size > 1) {
      fctx.fillStyle = "#fff8d6";
      fctx.fillRect(px - 1, py, 1, 1);
      fctx.fillRect(px + m.size, py, 1, 1);
    }
  }
}
$("victory-replay").onclick = () => {
  $("victory").hidden = true;
  $("victory").classList.remove("entering");
  ending = null;
  begin(false);
};
$("victory-explore").onclick = () => {
  $("victory").hidden = true;
  $("victory").classList.remove("entering");
  $("areaBanner").classList.remove("show");
  $("areaBanner").textContent = "";
  $("milestoneBanner").classList.remove("show");
  $("milestoneBanner").textContent = "";
  $("comboBadge").textContent = "";
  ending = null;
  mode = "play";
  $("hud").hidden = false;
  setupVillagers();
  music("village");
  hud();
  updateLocation();
  updatePrompt();
  save();
  toast(t("victory.exploreToast"), 4);
};
$("victory-menu").onclick = () => {
  home();
};
function conversation(lines, done) {
  combo.reset();
  resetInput();
  setAction("interact");
  dialog = { lines, i: 0, done, start: elapsed, n: 0 };
  $("dialog").hidden = false;
  sound("npc");
  line();
}
function line() {
  const [who, words] = dialog.lines[dialog.i];
  dialogSpeaker = who !== "player" && villagers[who] ? who : dialogSpeaker;
  dialog.start = elapsed;
  dialog.n = 0;
  dialog.words = words;
  $("portrait").src = "actors/" + who + "-portrait.png";
  $("dialog").querySelector("h3").textContent = names()[who];
  $("dialog").querySelector("p").textContent = "";
  $("answers").replaceChildren();
  const b = document.createElement("button");
  b.textContent = t("text.continue");
  b.onclick = advance;
  $("answers").append(b);
}
function advance() {
  if (!dialog) return;
  if (dialog.n < dialog.words.length) {
    dialog.n = dialog.words.length;
    $("dialog").querySelector("p").textContent = dialog.words;
    return;
  }
  if (++dialog.i < dialog.lines.length) {
    line();
    return;
  }
  const done = dialog.done;
  dialog = null;
  dialogSpeaker = null;
  $("dialog").hidden = true;
  resetInput();
  done?.();
}
function elderChoice() {
  popup(
    "choice",
    "<h3>" +
      t("text.elder.rowan") +
      "</h3>" +
      "<p>" +
      t("text.will.you.help.us.find.the.heart.of.eldoria") +
      "</p>",
    [
      [
        t("text.i.ll.help"),
        () => {
          closeModal();
          if (!s.reward && s.stage === 2) {
            s.reward = true;
            s.potions += 2;
            s.gold += 30;
            stage(3);
            sound("quest");
            toast(t("text.quest.accepted.2.health.potions.30.gold"), 4);
          }
        },
      ],
      [
        t("text.tell.me.more"),
        () => {
          closeModal();
          conversation(
            [
              [
                "elder",
                t(
                  "text.the.crystal.kept.our.lanterns.burning.through.the.longest",
                ),
              ],
            ],
            elderChoice,
          );
        },
      ],
    ],
  );
}
function nearest() {
  let best = null,
    min = 41;
  for (const k of Object.keys(villagers)) {
    const d = distance(s.x, s.y, npcPos(k));
    if (d < min) {
      best = k;
      min = d;
    }
  }
  return best;
}
function interact() {
  if (overlay) return;
  if (dialog) {
    advance();
    return;
  }
  if (mode !== "play") return;
  if(trials?.interact()) return;
  if (activity?.kind === "fish") {
    reel();
    return;
  }
  if (activity || sideResult) return;
  const use = activityNear();
  if (use) {
    useActivity(use);
    return;
  }
  const n = nearest();
  if (trials?.f.crystal_restored && n==="elder" && !trials.s.cutscene_seen_ids.includes("rowan_thanks")) {
    trials.s.cutscene_seen_ids.push("rowan_thanks");save();
    conversation([["elder",say("Cahaya kristal kembali menyinari kampung kita. Terima kasih, sahabat.","The crystal lights our village again. Thank you, my friend.")]]);
    return;
  }
  if (n === "kael") {
    sound("forge");
    return openForge();
  }
  if (!n) {
    if (distance(s.x, s.y, world.spots.gate) < 66)
      toast(
        s.gate
          ? t("text.the.forest.path.is.open")
          : t("text.the.gate.is.sealed.seek.the.elder.and.complete"),
      );
    return;
  }
  const [x, y] = npcPos(n);
  facing =
    Math.abs(x - s.x) > Math.abs(y - s.y)
      ? x < s.x
        ? "left"
        : "right"
      : y < s.y
        ? "up"
        : "down";
  if (villagers[n]) {
    villagers[n].direction = face(s.x - x, s.y - y, villagers[n].direction);
    villagers[n].action = "idle";
  }
  if (n === "courier" && s.scene === "tavern") {
    const hasPrep = s.stage >= 3 || s.gardenQuest === sideStates.DONE || s.fishingQuest === sideStates.DONE;
    return conversation(
      [
        [
          "courier",
          hasPrep
            ? t("courier.tavernPrep")
            : t("text.one.last.cup.before.the.northern.road.mira.keeps"),
        ],
      ],
      () => {
        if (hasPrep && unlockIntel(s, "courier_vault")) {
          save();
          sound("quest");
          toast(t("intel.recordedToast"), 3.5);
        }
      },
    );
  }
  if (n === "mira" && s.scene === "tavern")
    return conversation(
      [["mira", t("text.welcome.to.the.golden.hearth.take.a.seat.by")]],
      welcome,
    );
  if (n === "gardener" || n === fisherman) return sideConversation(n);
  if (n === "elder" && s.stage === 2)
    return conversation(
      [
        [
          "elder",
          t("text.the.heart.of.eldoria.is.missing.strange.creatures.have"),
        ],
        ["player", t("text.what.can.i.do.to.help")],
        ["elder", t("text.speak.to.sir.aldric.he.will.prepare.you.for")],
      ],
      elderChoice,
    );
  if (n === "knight" && s.sword && !s.practice)
    return popup("practice", "<h2>" + t("text.repeat.training") + "</h2>", [
      [
        t("text.practice"),
        () => {
          closeModal();
          s.practice = true;
          s.training = "hit";
          s.hits = 0;
          save();
          hud();
        },
      ],
      [t("text.back"), closeModal],
    ]);
  if (n === "knight" && practicing() && s.training === "talk")
    return conversation(
      [
        ["knight", t("text.the.forest.is.dangerous.let.s.see.how.well")],
        ["knight", t("text.face.a.straw.dummy.and.swing.three.times.then")],
      ],
      () => {
        s.training = "hit";
        save();
        hud();
        toast(
          touchDevice()
            ? t("text.face.a.dummy.and.tap.attack")
            : t("text.face.a.dummy.space.or.j.to.attack"),
          3,
        );
      },
    );
  if (n === "wizard" && s.stage === 4)
    return conversation(
      [
        [
          "wizard",
          t("text.i.sensed.the.crystal.s.energy.near.whispering.forest"),
        ],
        [
          "wizard",
          t("text.but.something.darker.is.awakening.beyond.the.trees"),
        ],
        ["player", t("text.then.i.ll.begin.my.search.there")],
      ],
      () => {
        s.gate = true;
        stage(5);
        sound("crystal");
        particles.push({
          x,
          y: y - 28,
          t: elapsed,
          label: "✧",
          color: "#7cffe0",
        });
        setTimeout(() => {
          if (mode === "play" && s.stage === 5) sound("gate");
        }, 750);
        showMilestone(t("milestone.gateTitle"), t("milestone.gateSub"));
        toast(t("text.forest.gate.unlocked.journal.updated"), 4);
      },
    );
  const restored = Boolean(trials?.f.crystal_restored);
  const texts = {
    gardener: t("text.the.western.garden.is.drinking.well.this.spring.help"),
    courier: restored
      ? t("postgame.courier")
      : t("text.i.carry.letters.from.the.northern.road.lately.the"),
    mira: restored
      ? t("postgame.mira")
      : t("text.the.hearth.is.warm.traveler.even.on.the.darkest"),
    kael: restored
      ? t("postgame.kael")
      : t("text.a.steady.hand.makes.a.fine.blade.aldric.will"),
    elder: restored
      ? say(
          "Cahaya kristal kembali menyinari kampung kita. Terima kasih, sahabat.",
          "The crystal lights our village again. Thank you, my friend.",
        )
      : s.reward
        ? t("text.sir.aldric.and.elric.know.the.road.ahead.go")
        : t("text.welcome.traveler.take.a.few.steps.through.our.village"),
    knight: restored
      ? t("postgame.knight")
      : s.stage < 3
        ? t("text.seek.elder.rowan.by.the.village.well")
        : s.sword
          ? t("text.your.footwork.has.improved.keep.your.sword.close")
          : t("text.keep.your.eyes.on.the.dummy.and.your.feet"),
    wizard: restored
      ? t("postgame.wizard")
      : s.gate
        ? t("text.follow.the.northern.path.the.gate.will.open.for")
        : t("text.something.stirs.beyond.the.trees.come.back.after.sir"),
  };
  conversation([[n, texts[n]]]);
}
function attack() {
  if (
    mode !== "play" ||
    overlay ||
    dialog ||
    s.scene === "tavern" ||
    activity ||
    sideResult ||
    elapsed - dodgeTime < 0.24
  )
    return;
  const swing = combo.input(elapsed, dirs[facing]);
  if (swing) beginSwing(swing);
}
function combatLabel(key, ms, en) {
  const translated = t(key);
  return translated && translated !== key ? translated : say(ms, en);
}
function triggerShake(pixels, duration = 0.09) {
  shake = Math.max(shake, clamp(Math.round(pixels), 1, 3));
  shakeTime = Math.max(shakeTime, duration);
}
function spawnDamageNumber(x, y, amount, crit = false, customColor = null) {
  const ox = Math.round(x + (Math.random() - 0.5) * 8);
  const oy = Math.round(y);
  particles.push({
    x: ox,
    y: oy,
    t: elapsed,
    label: crit ? amount + "!" : String(amount),
    color: customColor || (crit ? "#ffcf4a" : "#fff4d2"),
    crit,
    size: crit ? 14 : 11,
    life: crit ? 0.92 : 0.78,
  });
  if (crit) {
    particles.push({
      x: ox,
      y: oy - 11,
      t: elapsed,
      label: combatLabel("combat.crit", "KRIT!", "CRIT!"),
      color: "#7cffe0",
      crit: true,
      size: 9,
      life: 0.72,
    });
  }
}
function triggerPerfectDodge() {
  dodgePerfectTriggered = true;
  s.mana = clamp(
    (Number.isFinite(s.mana) ? s.mana : 60) + FOCUS_DODGE_GAIN,
    0,
    100,
  );
  const surgeBonus = s.buffs?.focusRegen > 0 ? FOCUS_SURGE_BONUS_SEC : 0;
  focusSurgeUntil = elapsed + FOCUS_SURGE_DURATION + surgeBonus;
  focusHudUntil = elapsed + 3.2;
  hitPause = Math.max(hitPause, 0.032);
  triggerShake(1, 0.07);
  burst(s.x, s.y - 12, "#7cffe0", 14);
  burst(s.x, s.y - 10, "#ffe58b", 8);
  particles.push({
    x: Math.round(s.x),
    y: Math.round(s.y - 26),
    t: elapsed,
    label: combatLabel("combat.perfectDodge", "ELAK SEMPURNA!", "PERFECT DODGE!"),
    color: "#7cffe0",
    crit: true,
    size: 10,
    life: 0.95,
  });
  sound("crystal");
  hud();
}
function applyEquippedWeapon(swing) {
  if (!swing || swing.weaponApplied || !s?.sword) return;
  swing.weaponApplied = true;
  const w = getWeapon(s.weapon);
  if (w.bonusDamage > 0) {
    swing.data = { ...swing.data, damage: swing.data.damage + w.bonusDamage };
  }
  if (!swing.crit && w.critChance > 0 && Math.random() < w.critChance) {
    applyCriticalSwing(swing, 1.45);
  }
}
function beginSwing(swing) {
  applyEquippedWeapon(swing);
  if (s.buffs?.attackBoost > 0) applyDamageMultiplier(swing, ATTACK_BUFF_MULT);
  if (elapsed < focusSurgeUntil) applyCriticalSwing(swing);
  action = swing.data.pose;
  actionStart = elapsed;
  sound(swing.data.cue);
}
function burst(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    const angle = (i * 2.4 + elapsed) % (2 * Math.PI);
    bursts.push({
      x,
      y,
      color,
      t: elapsed,
      dx: Math.cos(angle) * (15 + i * 3),
      dy: Math.sin(angle) * (15 + i * 3),
    });
  }
  if (bursts.length > 90) bursts.splice(0, bursts.length - 90);
}
function impact(swing) {
  applyEquippedWeapon(swing);
  if (!swing.buffed && s.buffs?.attackBoost > 0)
    applyDamageMultiplier(swing, ATTACK_BUFF_MULT);
  if (!swing.crit && elapsed < focusSurgeUntil) applyCriticalSwing(swing);
  const { damage, stop, pose } = swing.data;
  const isCrit = Boolean(swing.crit);
  const impactShake = isCrit
    ? 3
    : pose === "finisher"
      ? 2
      : pose === "crush"
        ? 2
        : 1;
  if (trials?.active) {
    lastImpactCrit = isCrit;
    const landed = trials.hit(swing);
    lastImpactCrit = false;
    if (landed) {
      hitPause = clamp(stop, 0.03, 0.05);
      triggerShake(impactShake, isCrit ? 0.12 : 0.08);
    }
    return;
  }
  const dummy =
    !sandbox &&
    world.spots.dummies.find(
      (p) =>
        inAttack(s.x, s.y, p[0], p[1], swing, 9) &&
        distance(s.x, s.y, p) <= swing.data.reach + 10,
    );
  const enemy = sandbox?.enemy;
  const hit =
    enemy?.hp && inAttack(s.x, s.y, enemy.x, enemy.y, swing, 3) ? enemy : null;
  if (!dummy && !hit) {
    if (practicing() && s.training === "hit")
      toast(t("text.move.closer.and.face.a.training.dummy"));
    return;
  }
  const [x, y] = dummy || [hit.x, hit.y];
  if (hit)
    hit.hit(swing, moveEntity, (target) => {
      s.enemiesDefeated = (s.enemiesDefeated || 0) + 1;
      burst(target.x, target.y - 12, "#9bca87", 14);
      sandbox.loot = [target.x, target.y];
      sound("defeat");
    });
  flashes.set(x + ":" + y, elapsed);
  sound(hit ? "enemyHit" : "dummy");
  hitPause = clamp(stop, 0.03, 0.05);
  triggerShake(impactShake, isCrit ? 0.12 : 0.08);
  burst(
    x,
    y - 15,
    isCrit ? "#fff0a6" : "#f4cb88",
    isCrit || pose === "finisher" ? 16 : 8,
  );
  spawnDamageNumber(x, y - 22, damage, isCrit);
  bumpComboBadge(swing);
  if (dummy && !s.sword && (s.stage < 3 || s.training === "talk")) {
    toast(
      s.stage < 3
        ? t("text.seek.elder.rowan.by.the.village.well")
        : t("text.find.sir.aldric"),
    );
  }
  if (dummy && practicing() && s.training === "hit") {
    s.hits++;
    if (s.hits === 3) {
      s.training = "dodge";
      sound("sideComplete");
      toast(
        touchDevice()
          ? t("text.aim.out.of.the.red.zone.and.tap.dodge")
          : t("text.dodge.out.of.the.red.strike.zone.q.or"),
        4,
      );
    }
    save();
    hud();
  }
}
function dodge() {
  if (
    mode !== "play" ||
    overlay ||
    dialog ||
    activity ||
    sideResult ||
    elapsed - dodgeTime < (practicing() && s.training === "dodge" ? 0.35 : 1.2)
  )
    return;
  if (combo.current && combo.current.age < combo.current.data.active) return;
  combo.reset();
  dodgeTime = elapsed;
  dodgePerfectTriggered = false;
  action = "dodge";
  actionStart = elapsed;
  const length = Math.hypot(...joy);
  dash = length > 0.08 ? joy.map((v) => v / length) : dirs[facing];
  burst(s.x, s.y, "#bdab82", 6);
  sound("dodge");
  const imminentThreat =
    sandbox?.enemy?.isThreatening?.(s, PERFECT_DODGE_WINDOW) ||
    (trials?.active && hasImminentTrialThreat(s, PERFECT_DODGE_WINDOW));
  if (imminentThreat) triggerPerfectDodge();
  if (warning && elapsed >= warning.start) warning.dodged = true;
}
function training(dt) {
  if (
    !practicing() ||
    s.training !== "dodge" ||
    distance(s.x, s.y, world.spots.knight) > 185
  ) {
    warning = null;
    return;
  }
  if (!warning) {
    warning = {
      x: s.x,
      y: s.y,
      start: elapsed,
      end: elapsed + 3,
      dodged: false,
    };
    return;
  }
  if (
    warning.dodged &&
    Math.hypot((s.x - warning.x) / 24, (s.y - warning.y) / 14) > 1
  ) {
    const repeat = s.practice;
    warning = null;
    s.training = "done";
    s.practice = false;
    s.sword = true;
    if (!repeat) {
      stage(4);
      showMilestone(t("milestone.swordTitle"), t("milestone.swordSub"));
    }
    save();
    hud();
    sound("quest");
    popup(
      "trained",
      "<h2>" +
        t("text.training.complete") +
        "</h2>" +
        "<p>" +
        t("text.you.have.mastered.attacking.and.dodging") +
        "</p>" +
        (repeat ? "" : "<p>" + t("text.wooden.sword.obtained") + "</p>"),
      [[t("text.continue"), closeModal]],
    );
  } else if (elapsed >= warning.end) {
    toast(t("text.watch.the.red.ground.then.dodge.out"), 2);
    warning = null;
  }
}
function finish(first) {
  s.returnedToVillage=true;
  trials.f.dungeon_unlocked=true;
  stage(6);
  enterWorld(false);
  if(first)sound("victory");
  trials.story(0,true);
  save();
}
function control(k) {
  if (k === "fullscreen") {
    toggleFullscreen();
    return;
  }
  if (activity?.kind === "fish" && k === "attack") {
    reel();
    return;
  }
  if (k === "pause" && overlay === "pause") {
    closeModal();
    return;
  }
  if (
    overlay ||
    mode !== "play" ||
    (seated && ["attack", "interact", "dodge"].includes(k))
  )
    return;
  if (activity && k === "pause") {
    stopFishing();
    return;
  }
  if (dialog && k !== "interact") return;
  ({ bag, journal, pause, attack, dodge, interact, potion: () => usePotion(false) })[k]?.();
}
document.querySelectorAll("[data-act]").forEach((button) => {
  const immediate = ["attack", "dodge", "potion"].includes(button.dataset.act);
  if (immediate)
    button.onpointerdown = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      control(button.dataset.act);
    };
  button.onclick = (event) => {
    if (!immediate || event.detail === 0) control(button.dataset.act);
  };
});
window.addEventListener("keydown", (e) => {
  if (e.target.matches?.("input")) return;
  const rawKey = e.key.toLowerCase();
  if (rawKey === "f" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    toggleFullscreen();
    return;
  }
  if (mode === "menu") return;
  if (
    activity?.kind === "fish" &&
    [" ", "j", "e", "escape"].includes(e.key.toLowerCase())
  ) {
    e.preventDefault();
    if (!e.repeat) {
      if (e.key === "Escape") stopFishing();
      else reel();
    }
    return;
  }
  const k = e.key.toLowerCase();
  if (
    ["tab", " ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)
  )
    e.preventDefault();
  if (e.repeat) return;
  if (overlay) {
    if(overlay==="save-conflict")return;
    if(overlay==="crystal-story" && ["e"," ","enter","escape"].includes(k)){e.preventDefault();closeModal();return}
    if (
      (k === "escape" ||
        (k === "i" && overlay === "bag") ||
        (k === "tab" && overlay === "journal")) &&
      mode === "play"
    )
      closeModal();
    return;
  }
  if (mode === "intro" && (k === "escape" || k === " ")) {
    enterWorld(true);
    return;
  }
  if (mode === "ending" && (k === "escape" || k === " ")) {
    showVictoryScreen();
    return;
  }
  if (mode === "victory") return;
  if (k === "m" && mode === "play") {
    $("minimap-wrap")?.classList.toggle("expanded");
    return;
  }
  keys.add(k);
  const map = {
    e: "interact",
    " ": "attack",
    j: "attack",
    q: "dodge",
    k: "dodge",
    r: "potion",
    h: "potion",
    i: "bag",
    tab: "journal",
    escape: "pause",
  };
  if (dialog && (k === " " || k === "enter")) advance();
  else if (map[k]) control(map[k]);
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => {
  resetInput();
  save();
});
window.addEventListener("pagehide", save);
const stick = $("stick");
function stickMove(e) {
  const r = stick.getBoundingClientRect(),
    dx = e.clientX - r.left - r.width / 2,
    dy = e.clientY - r.top - r.height / 2,
    radius = Math.max(24, r.width * 0.34),
    dist = Math.hypot(dx, dy),
    clamped = Math.min(dist, radius),
    nx = dist > 0 ? dx / dist : 0,
    ny = dist > 0 ? dy / dist : 0,
    mag = clamped / radius;
  joy[0] = nx * mag;
  joy[1] = ny * mag;
  stick.firstElementChild.style.transform =
    "translate(" + Math.round(nx * clamped * 0.85) + "px," + Math.round(ny * clamped * 0.85) + "px)";
}
let stickId = null;
stick.onpointerdown = (e) => {
  if (stickId !== null) return;
  stickId = e.pointerId;
  stick.setPointerCapture(e.pointerId);
  stickMove(e);
};
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) stickMove(e);
};
stick.onlostpointercapture = () => {
  stickId = null;
  joy.fill(0);
  stick.firstElementChild.style.transform = "";
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) resetInput();
});
canvas.onpointerdown = (e) => {
  if (e.pointerType === "mouse") control("attack");
};
const ready = Promise.all([makeWorld(), makeActors()]).then(([w, a]) => {
  world = w;
  drawActor = a;
});
function blocked(x, y) {
  if(trials?.map)return trials.blocked(x,y);
  if(trials?.invasion && y>trials.barrier())return true;
  if (sandbox) return x < 475 || x > 825 || y < 440 || y > 631;
  const indoor = s?.scene === "tavern";
  if (
    indoor
      ? x < 21 || x > 458 || y < 58 || y > 251
      : x < 7 || x > 1273 || y < 8 || y > 1017
  )
    return true;
  return terrainBlocked(indoor ? tavern : world, x, y);
}
function move(dx, dy) {
  const near = Object.values(villagers).filter(
    (n) => Math.hypot(n.x - s.x, n.y - s.y) < 24,
  );
  moveEntity(
    s,
    dx,
    dy,
    (x, y) =>
      blocked(x, y) ||
      near.some((n) => {
        const separation = Math.hypot(x - n.x, (y - n.y) * 1.45);
        return (
          separation < 10 &&
          separation < Math.hypot(s.x - n.x, (s.y - n.y) * 1.45)
        );
      }),
  );
}
function moveEntity(entity, dx, dy, obstructed = blocked) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3));
  for (let i = 0; i < steps; i++) {
    if (!obstructed(entity.x + dx / steps, entity.y)) entity.x += dx / steps;
    if (!obstructed(entity.x, entity.y + dy / steps)) entity.y += dy / steps;
  }
}
function area() {
  if(trials?.active)return trials.label;
  if (sandbox) return t("text.combat.test.arena");
  if (s.scene === "tavern") return t("text.the.golden.hearth.interior");
  const x = s.x,
    y = s.y;
  if (y < 160) return t("text.northern.forest.gate");
  if (x < 375 && y > 825) return t("text.fisherman.s.pond");
  if (x < 350 && y > 370 && y < 600) return t("text.community.garden");
  for (const [id, label] of Object.entries({
    elder: t("text.village.square"),
    knight: t("text.training.ground"),
    wizard: t("text.elric.s.cottage"),
    mira: t("text.the.golden.hearth"),
    kael: t("text.blacksmith.workshop"),
  }))
    if (distance(x, y, world.spots[id]) < 175) return label;
  return y > 780 ? t("text.southern.entrance") : t("text.eldoria.village");
}
let nextAmbient = 5,
  stride = 0,
  hurtUntil = 0;
let gateHint = false,
  lastArea = "";
function update(dt) {
  if (mode === "intro") {
    if (elapsed - sceneStart > 8.4)
      $("cinema").querySelector("p").textContent = t("text.the.next.morning");
    if (elapsed - sceneStart > 12) enterWorld(true);
    return;
  }
  if (mode === "ending" && ending) {
    const t = elapsed - ending.start;
    const [ax, ay] = ending.altar;
    updateVillagers(villagers, s, dt, elapsed, false);
    if (t >= 0.35 && !ending.cues.has("spark1")) {
      ending.cues.add("spark1");
      burst(ax, ay - 18, "#7cffe0", 16);
      burst(ax, ay - 16, "#ffe48c", 10);
    }
    if (t >= 1.5 && !ending.cues.has("pulse")) {
      ending.cues.add("pulse");
      $("cinema").querySelector("p").textContent = ending.subtitle;
      sound("victoryPulse");
      burst(ax, ay - 22, "#ffe694", 22);
      burst(ax, ay - 20, "#a8fff0", 16);
    }
    if (t >= 2.75 && !ending.cues.has("rise2")) {
      ending.cues.add("rise2");
      sound("crystal");
      burst(ax, ay - 26, "#fff2b6", 24);
    }
    if (t >= 3.6 && !ending.cues.has("fanfare")) {
      ending.cues.add("fanfare");
      sound("victoryBurst");
      burst(ax, ay - 26, "#ffffff", 26);
      burst(ax, ay - 24, "#ffd972", 22);
    }
    if (t >= 5.25) showVictoryScreen();
    return;
  }
  if (mode === "victory") return;
  if (dialog) {
    const n = Math.min(
      dialog.words.length,
      Math.floor((elapsed - dialog.start) * 40),
    );
    if (n > dialog.n) {
      dialog.n = n;
      $("dialog").querySelector("p").textContent = dialog.words.slice(0, n);
      if (dialog.words[n - 1]?.trim()) sound("dialogue");
    }
    return;
  }
  if (mode !== "play" || overlay) return;
  s.playTime = (s.playTime || 0) + dt;
  updateVillagers(
    villagers,
    s,
    dt,
    elapsed,
    practicing() && s.training !== "talk",
  );
  updateBuffs(dt);
  if (seated) {
    if (bite && elapsed - bite.start > 0.95) {
      toast(t("meal.finishedBuff", { summary: mealSummaryText(bite) }), 3.5);
      bite = null;
      dining();
    }
    updateLocation();
    return;
  }
  if (activity || sideResult) {
    updateActivity();
    return;
  }
  const oldX = s.x,
    oldY = s.y;
  let dx =
      joy[0] +
      Number(keys.has("d") || keys.has("arrowright")) -
      Number(keys.has("a") || keys.has("arrowleft")),
    dy =
      joy[1] +
      Number(keys.has("s") || keys.has("arrowdown")) -
      Number(keys.has("w") || keys.has("arrowup"));
  const len = Math.hypot(dx, dy);
  if (elapsed - dodgeTime < 0.24) {
    velX = dash[0] * 140;
    velY = dash[1] * 140;
    move(dash[0] * 220 * dt, dash[1] * 220 * dt);
  } else if (!combo.current) {
    if (len > 0.08) {
      const run = keys.has("shift") || Math.hypot(...joy) > 0.78;
      facing =
        Math.abs(dx) > Math.abs(dy)
          ? dx < 0
            ? "left"
            : "right"
          : dy < 0
            ? "up"
            : "down";
      setAction(run ? "run" : "walk");
      const maxSpeed = run ? 108 : 66;
      const targetVx = (dx / Math.max(1, len)) * maxSpeed;
      const targetVy = (dy / Math.max(1, len)) * maxSpeed;
      const accel = 1 - Math.exp(-dt * 22);
      velX += (targetVx - velX) * accel;
      velY += (targetVy - velY) * accel;
      move(velX * dt, velY * dt);
    } else {
      const decel = 1 - Math.exp(-dt * 26);
      velX += (0 - velX) * decel;
      velY += (0 - velY) * decel;
      if (Math.hypot(velX, velY) > 6) move(velX * dt, velY * dt);
      else velX = velY = 0;
      setAction("idle");
    }
  } else {
    velX = velY = 0;
  }
  if (action === "walk" || action === "run") {
    stride += Math.hypot(s.x - oldX, s.y - oldY);
    if (stride >= 17) {
      stride %= 17;
      sound(s.scene === "tavern" ? "woodStep" : "step");
      if (action === "run" && s.scene !== "tavern") {
        burst(s.x, s.y - 1, trials?.map ? "#7f8a96" : "#c7ba92", isEco() ? 2 : 3);
      }
    }
  }
  if (comboStreak > 0 && elapsed > comboStreakUntil) {
    comboStreak = 0;
    $("comboBadge").textContent = "";
  }
  updatePrompt();
  if (s.scene === "tavern") {
    updateLocation();
    return;
  }
  if (s.stage === 1) {
    s.moved += Math.hypot(s.x - oldX, s.y - oldY);
    if (s.moved >= 80) {
      stage(2);
      toast(t("text.find.elder.rowan.beside.the.well"));
    }
  }
  if (shakeTime > 0) {
    shakeTime = Math.max(0, shakeTime - dt);
    if (shakeTime === 0) shake = 0;
  }
  if (hitPause > 0) hitPause = Math.max(0, hitPause - dt);
  else combo.update(dt, elapsed, dirs[facing], impact, beginSwing);
  if(trials?.active){
    if (hitPause === 0) trials.step(dt);
    const boss=trials.boss;
    const bar=$("bossBar");bar.hidden=!boss;
    if(boss){
      bar.classList.toggle("phase2", boss.phaseNumber === 2);
      bar.firstElementChild.textContent=boss.def.display_name[language()]+" · "+boss.hp+" / "+boss.maxHp;
      bar.lastElementChild.style.width=100*boss.hp/boss.maxHp+"%";
      if (audio.scene !== "boss") music("boss");
    }
    updateLocation();return;
  }
  if(trials) trials.guard=Math.max(0,trials.guard-dt);
  $("bossBar").hidden=true;
  if (sandbox) {
    if (hitPause === 0)
      sandbox.enemy.step(dt, s, moveEntity, (damage) => {
        const sinceDodge = elapsed - dodgeTime;
        if (sinceDodge < 0.26) {
          if (!dodgePerfectTriggered && sinceDodge <= PERFECT_DODGE_WINDOW)
            triggerPerfectDodge();
          else toast(t("text.evaded"));
          return;
        }
        s.hp = Math.max(0, s.hp - damage);
        hurtUntil = elapsed + 0.25;
        spawnDamageNumber(s.x, s.y - 20, damage, false, "#ff7b70");
        triggerShake(2, 0.11);
        if (s.hp === 0) {
          mode = "defeat";
          resetInput();
          combo.reset();
          popup(
            "defeat",
            "<h2>" +
              t("text.you.have.fallen") +
              "</h2>" +
              "<p>" +
              t("text.the.practice.encounter.has.ended") +
              "</p>",
            [
              [t("text.retry"), () => begin(false)],
              [t("text.main.menu"), home],
            ],
          );
        } else toast(t("text.orc.strike") + damage + (" " + t("text.hp")), 1);
        sound("enemyHit");
        hud();
      });
    if (sandbox.loot && distance(s.x, s.y, sandbox.loot) < 17) {
      sandbox.loot = null;
      s.gold += 10;
      sound("item");
      toast(t("text.orc.loot.10.gold"));
      hud();
    }
  }
  training(dt);
  if (!s.foundCoin && distance(s.x, s.y, coins) < 15) {
    s.foundCoin = true;
    s.gold += 1;
    sound("item");
    save();
    hud();
    toast(t("text.collected.1.gold"));
  }
  const nearGate = distance(s.x, s.y, world.spots.gate) < 36;
  if (nearGate && s.gate && s.stage === 5) {
    finish(true);
    return;
  }
  if (nearGate && !s.gate && !gateHint) {
    toast(t("text.forest.gate.sealed.speak.to.the.elder.aldric.and"), 3);
    gateHint = true;
  }
  if (!nearGate) gateHint = false;
  if (
    !s.gate &&
    s.y < world.spots.gate[1] + 1 &&
    Math.abs(s.x - world.spots.gate[0]) < 34
  )
    s.y = world.spots.gate[1] + 1;
  updateLocation();
}
function openForge(message = "") {
  Object.assign(s, normalizeWeapons(s));
  const current = getWeapon(s.weapon);
  const intro =
    message ||
    say(
      "Pilih senjata untuk ditempa atau dipakai. Emas anda: " + s.gold,
      "Choose a weapon to forge or equip. Your gold: " + s.gold,
    );
  const rowsHtml = WEAPONS.map((w) => {
    const owned = s.weaponsOwned.includes(w.id) || (w.id === "wooden" && s.sword);
    const equipped = s.sword && s.weapon === w.id;
    const status = equipped
      ? say("Dipakai", "Equipped")
      : owned
        ? say("Pakai", "Equip")
        : say("Tempa · ", "Forge · ") + w.price + " " + t("hud.goldUnit");
    const locked = !owned && (!s.sword && w.id === "wooden");
    return (
      '<div class="forge-item ' +
      (equipped ? "equipped" : "") +
      '">' +
      '<div class="forge-info"><strong style="color:' +
      w.color +
      '">' +
      w.name +
      "</strong><small>" +
      w.desc +
      "</small></div>" +
      '<button type="button" data-weapon="' +
      w.id +
      '"' +
      (equipped || locked ? " disabled" : "") +
      ">" +
      (locked ? say("Jumpa Aldric", "See Aldric") : status) +
      "</button></div>"
    );
  }).join("");

  const sharpenHtml =
    '<div class="forge-item">' +
    '<div class="forge-info"><strong>' +
    say("Batu Asah Tempa", "Whetstone Polish") +
    "</strong><small>" +
    say("+20% Serangan selama 2 minit", "+20% Attack for 2 minutes") +
    "</small></div>" +
    '<button type="button" id="forge-sharpen">' +
    say("Asah · ", "Polish · ") +
    WHETSTONE_PRICE +
    " " +
    t("hud.goldUnit") +
    "</button></div>";

  popup(
    "forge",
    "<h2>" +
      say("Bengkel Tempa · Kael", "Blacksmith Forge · Kael") +
      "</h2>" +
      "<p>" +
      intro +
      "</p>" +
      '<div class="forge-list">' +
      rowsHtml +
      sharpenHtml +
      "</div>" +
      '<p style="font-size:12px;color:#ffe28a">' +
      say("Senjata aktif: ", "Equipped: ") +
      (s.sword ? current.name + " (" + current.desc + ")" : say("Tiada lagi", "None yet")) +
      "</p>",
    [[t("text.close"), closeModal]],
  );

  const modal = $("modal");
  modal.querySelectorAll("button[data-weapon]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-weapon");
      const w = getWeapon(id);
      const owned = s.weaponsOwned.includes(id);
      if (owned) {
        const prevMax = getMaxHp(s);
        s.weapon = id;
        s.sword = true;
        const nextMax = getMaxHp(s);
        if (nextMax > prevMax) s.hp = Math.min(nextMax, s.hp + (nextMax - prevMax));
        sound("click");
        save();
        hud();
        openForge(say("Memakai " + w.name + "!", "Equipped " + w.name + "!"));
        return;
      }
      if (s.gold < w.price) {
        sound("unavailable");
        openForge(
          say(
            "Emas tidak cukup (" + w.price + " emas diperlukan).",
            "Not enough gold (" + w.price + " gold needed).",
          ),
        );
        return;
      }
      const prevMax = getMaxHp(s);
      s.gold -= w.price;
      s.sword = true;
      s.weaponsOwned.push(id);
      s.weapon = id;
      const nextMax = getMaxHp(s);
      s.hp = Math.min(nextMax, s.hp + Math.max(10, nextMax - prevMax));
      sound("forge");
      sound("quest");
      burst(s.x, s.y - 12, w.color, 18);
      save();
      hud();
      openForge(say("Berjaya ditempa & dipakai: " + w.name + "!", "Forged & equipped: " + w.name + "!"));
    };
  });

  const sharpBtn = $("forge-sharpen");
  if (sharpBtn) {
    sharpBtn.onclick = () => {
      if (s.gold < WHETSTONE_PRICE) {
        sound("unavailable");
        openForge(
          say(
            "Emas tidak cukup (" + WHETSTONE_PRICE + " emas diperlukan).",
            "Not enough gold (" + WHETSTONE_PRICE + " gold needed).",
          ),
        );
        return;
      }
      s.gold -= WHETSTONE_PRICE;
      s.buffs = normalizeBuffs(s.buffs);
      s.buffs.attackBoost = Math.max(s.buffs.attackBoost || 0, 120);
      sound("forge");
      sound("buff");
      burst(s.x, s.y - 12, "#ffe28a", 14);
      save();
      hud();
      openForge(say("Pedang diasah tajam! +20% Serangan aktif.", "Blade honed! +20% Attack active."));
    };
  }
}

function getActiveInteractable() {
  if (!s || mode !== "play" || overlay || dialog || activity || sideResult || seated)
    return null;
  const trialObj = trials?.near?.();
  if (trialObj) {
    const label = trials.prompt(trialObj);
    if (label) {
      return {
        label,
        x: trialObj.p[0],
        y: trialObj.p[1],
        offsetY: trialObj.kind === "gate" ? 26 : 24,
      };
    }
  }
  const use = activityNear();
  if (use) {
    const pos =
      use.kind === "seat"
        ? use.seat
        : use.kind === "enter-tavern"
          ? tavernDoor
          : use.kind === "exit-tavern"
            ? roomExit
            : use.kind === "fish"
              ? fishSpot
              : use.spot || [s.x, s.y];
    return { label: use.label, x: pos[0], y: pos[1], offsetY: 22 };
  }
  const n = nearest();
  if (n) {
    const pos = npcPos(n);
    const label =
      n === "kael"
        ? say("Tempa · ", "Forge · ") + names()[n]
        : t("text.talk") + " " + names()[n];
    return { label, x: pos[0], y: pos[1], offsetY: 36 };
  }
  return null;
}

function updatePrompt() {
  const target = getActiveInteractable();
  const label = target?.label || "";
  const touch = touchDevice();
  const promptEl = $("prompt");
  if (label) {
    const keyLabel = touch ? "○" : "E";
    promptEl.innerHTML =
      '<span class="prompt-key">' +
      keyLabel +
      "</span><span>" +
      label +
      "</span>";
  } else {
    promptEl.textContent = "";
  }
  const talkBtn = $("touchTalk");
  if (talkBtn) {
    const labelSpan = talkBtn.querySelector("span");
    if (labelSpan) labelSpan.textContent = t("text.interact");
    else talkBtn.textContent = t("text.interact");
    talkBtn.classList.toggle("prompt-ready", Boolean(label));
    talkBtn.hidden = false;
  }
}

$("minimap-wrap")?.addEventListener("click", (e) => {
  e.stopPropagation();
  $("minimap-wrap").classList.toggle("expanded");
});
function updateLocation() {
  const where = area();
  if (lastArea !== where) {
    const hadPrevious = areaBannerReady && Boolean(lastArea);
    music(
      trials?.boss
        ? "boss"
        : trials?.map
          ? "dungeon"
          : trials?.invasion
            ? "training"
            : s.scene === "tavern"
              ? "tavern"
              : where === t("text.training.ground")
                ? "training"
                : "village",
    );
    lastArea = where;
    if (hadPrevious) showAreaBanner(where);
    areaBannerReady = true;
  }
  $("location").textContent = where;
  if (elapsed >= nextAmbient) {
    nextAmbient = elapsed + 4.4 + Math.sin(elapsed * 0.35) * 1.4;
    if (s.scene === "tavern") sound("hearth");
    else if (trials?.map) sound("dungeonDrip");
    else if (where === t("text.blacksmith.workshop")) sound("forge");
    else if (where === t("text.fisherman.s.pond")) sound("pond");
  }
  if (elapsed > noticeUntil) $("toast").textContent = "";
  if (elapsed - lastSave > 2) {
    lastSave = elapsed;
    save();
  }
}
function resize() {
  const w = Math.max(1, canvas.clientWidth),
    h = Math.max(1, canvas.clientHeight);
  const phone = touchDevice() || Math.min(w, h) <= 500;
  // On phones, zoom closer onto the hero so the camera actively tracks movement and fills the screen cleanly.
  const scale = phone
    ? Math.max(2, Math.min(w / 285, h / 160))
    : Math.max(1, Math.round(Math.min(w / 470, h / 264)));
  const cw = Math.max(160, Math.round(w / scale)),
    ch = Math.max(110, Math.round(h / scale));
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
    ctx.imageSmoothingEnabled = false;
  }
}
function marker(x, y, t) {
  const yy = Math.round(y + Math.sin(t * 4) * 2);
  ctx.fillStyle = "#4d3d25";
  ctx.fillRect(x - 3, yy - 1, 7, 10);
  ctx.fillStyle = "#ffe180";
  ctx.fillRect(x - 1, yy, 3, 5);
  ctx.fillRect(x - 1, yy + 6, 3, 2);
}
function render(dt) {
  if (mode === "victory") {
    renderVictoryFx(dt);
    return;
  }
  if (!world || !s || mode === "menu") return;
  resize();
  const w = canvas.width,
    h = canvas.height;
  if (s.scene === "tavern") {
    renderTavern(dt, w, h);
    return;
  }
  let tx = s.x,
    ty = s.y;
  if (mode === "intro") {
    tx = 630 + Math.sin((elapsed - sceneStart) * 0.2) * 17;
    ty = 500;
    cx = tx;
    cy = ty;
  } else if (mode === "ending" && ending) {
    const t = elapsed - ending.start;
    const [ax, ay] = ending.altar;
    tx = ax + Math.sin(t * 0.55) * 8;
    ty = ay - 14 - Math.min(20, t * 4);
    const f = 1 - Math.exp(-dt * 2.4);
    cx += (tx - cx) * f;
    cy += (ty - cy) * f;
  } else if (overlay !== "crystal-story") {
    if (dialog && dialogSpeaker && villagers[dialogSpeaker]) {
      const [nx, ny] = npcPos(dialogSpeaker);
      tx = (s.x + nx) * 0.5;
      ty = (s.y + ny) * 0.5;
    } else if (cameraFocus && elapsed < cameraFocus.until) {
      tx = s.x * 0.65 + cameraFocus.x * 0.35;
      ty = s.y * 0.65 + cameraFocus.y * 0.35;
    } else {
      tx = s.x + clamp(velX * 0.13, -14, 14);
      ty = s.y + clamp(velY * 0.13, -12, 12);
    }
    const f = 1 - Math.exp(-dt * (dialog ? 4.2 : 6.2));
    cx += (tx - cx) * f;
    cy += (ty - cy) * f;
  }
  const floor=trials?.map ? trials.ground() : world.ground;
  const offset=(center,screen,span)=>Math.round(span<screen?(span-screen)/2:clamp(center-screen/2,0,span-screen));
  let ox=offset(cx,w,floor.width),oy=offset(cy,h,floor.height);
  if (mode === "intro" && Math.abs(elapsed - sceneStart - 6.2) < 0.3)
    ox += Math.round(Math.sin(elapsed * 90) * 2);
  let kickX = 0,
    kickY = 0;
  if ((shakeTime > 0 || hitPause > 0) && shake > 0) {
    const mag = clamp(Math.round(shake), 1, 3);
    kickX = Math.round(Math.sin(elapsed * 190) * mag);
    kickY = Math.round(Math.cos(elapsed * 230) * Math.max(1, mag - 1));
  }
  ctx.setTransform(
    1,
    0,
    0,
    1,
    Math.round(-ox + kickX),
    Math.round(-oy + kickY),
  );
  ctx.fillStyle = trials?.map?"#121521":"#243b2d";
  ctx.fillRect(ox, oy, w, h);
  if (sandbox) ctx.drawImage(sandbox.ground, 456, 415);
  else ctx.drawImage(floor, 0, 0);
  if (warning && elapsed >= warning.start) {
    ctx.save();
    ctx.fillStyle =
      "rgba(205,57,44," + (0.3 + 0.11 * Math.sin(elapsed * 15)) + ")";
    ctx.beginPath();
    ctx.ellipse(warning.x, warning.y, 24, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffab76";
    ctx.stroke();
    ctx.restore();
  }
  const objects = sandbox || trials?.map
    ? []
    : world.objects.filter(
        (o) =>
          o.x > ox - 100 &&
          o.x < ox + w + 100 &&
          o.y > oy - 10 &&
          o.y < oy + h + 150,
      );
  if (!sandbox && !s.gate) {
    const [gx, gy] = world.spots.gate;
    objects.push({
      y: gy - 4,
      draw: () => {
        ctx.fillStyle = "#493927";
        ctx.fillRect(gx - 25, gy - 15, 50, 5);
        ctx.fillRect(gx - 25, gy - 8, 50, 4);
        ctx.fillStyle = "#ab8353";
        ctx.fillRect(gx - 25, gy - 15, 50, 2);
        ctx.fillRect(gx - 25, gy - 8, 50, 1);
        for (const offset of [-23, 21]) {
          ctx.fillStyle = "#513c2b";
          ctx.fillRect(gx + offset, gy - 19, 4, 17);
          ctx.fillStyle = "#cfa976";
          ctx.fillRect(gx + offset, gy - 19, 3, 2);
        }
      },
    });
  }
  for (const k of ["player", ...Object.keys(villagers)]) {
    if (k === "player" && mode === "intro") continue;
    const [x, y] = k === "player" ? [s.x, s.y] : npcPos(k);
    objects.push({
      y,
      draw: () =>
        drawActor(
          ctx,
          k,
          x,
          y,
          k === "player" ? facing : villagers[k]?.direction || "right",
          k === "player" ? action : villagers[k]?.action || "idle",
          k === "player"
            ? (combo.current?.age ?? elapsed - actionStart)
            : (villagers[k]?.phase ?? elapsed),
        ),
    });
  }
  if (!sandbox && !trials?.active && !s.foundCoin && gold.complete)
    objects.push({
      y: coins[1],
      draw: () => ctx.drawImage(gold, coins[0] - 5, coins[1] - 8, 10, 10),
    });
  if (sandbox) {
    const foe = sandbox.enemy;
    objects.push({
      x: foe.x,
      y: foe.y,
      draw: () => {
        foe.drawTelegraph?.(ctx, elapsed);
        const pose = !foe.hp
          ? "death"
          : foe.state === "Hurt"
            ? "hurt"
            : ["Chase", "Patrol", "Attack"].includes(foe.state)
              ? "walk"
              : "idle";
        ctx.save();
        if (foe.whiteFlash > 0) ctx.filter = "brightness(0) invert(1)";
        drawActor(ctx, "orc", foe.x, foe.y, foe.direction, pose, foe.age);
        ctx.restore();
        devTools.drawEnemy(ctx, foe);
        foe.drawTelegraphIcon?.(ctx, elapsed);
      },
    });
    if (sandbox.loot && gold.complete)
      ctx.drawImage(gold, sandbox.loot[0] - 8, sandbox.loot[1] - 12, 16, 16);
  }
  trials?.paint(ctx,objects,elapsed,isEco());
  objects.sort((a, b) => a.y - b.y);
  for (const o of objects) {
    const age = elapsed - (flashes.get(o.x + ":" + o.y) ?? -10);
    ctx.save();
    if (age < 0.22) ctx.translate(Math.round(3 * Math.sin(age * 80)), 0);
    o.draw(ctx, elapsed);
    ctx.restore();
  }
  if ((sandbox || trials?.active) && elapsed < hurtUntil) {
    ctx.fillStyle = "#ff9f7766";
    ctx.fillRect(Math.round(s.x - 7), Math.round(s.y - 21), 14, 11);
  }
  if (elapsed < focusSurgeUntil) {
    const left = clamp(
      (focusSurgeUntil - elapsed) / FOCUS_SURGE_DURATION,
      0,
      1,
    );
    const px = Math.round(s.x);
    const py = Math.round(s.y);
    // Crisp retro pixel aura around the player during Focus Surge
    for (let i = 0; i < 6; i++) {
      const a = elapsed * 9 + (i * Math.PI) / 3;
      const rx = Math.round(px + Math.cos(a) * 10);
      const ry = Math.round(py - 11 + Math.sin(a) * 5);
      ctx.fillStyle = i % 2 ? "#ffe58b" : "#7cffe0";
      ctx.fillRect(rx, ry, 2, 2);
    }
    // Pixel-crisp Focus Surge countdown bar under player feet
    ctx.fillStyle = "#1b242c";
    ctx.fillRect(px - 10, py + 4, 20, 3);
    ctx.fillStyle = Math.floor(elapsed * 16) % 2 ? "#7cffe0" : "#ffe58b";
    ctx.fillRect(px - 9, py + 5, Math.max(1, Math.round(18 * left)), 1);
  } else if (
    (sandbox || trials?.active || elapsed < focusHudUntil) &&
    Number.isFinite(s.mana)
  ) {
    const px = Math.round(s.x);
    const py = Math.round(s.y);
    ctx.fillStyle = "#1b242c";
    ctx.fillRect(px - 9, py + 4, 18, 2);
    ctx.fillStyle = "#5cc9c0";
    ctx.fillRect(
      px - 8,
      py + 4,
      Math.round((16 * clamp(s.mana, 0, 100)) / 100),
      1,
    );
  }
  drawTrail(ctx, combo.current, s.x, s.y);
  if (!sandbox && !trials?.active) drawActivities(ctx);
  for (const [x, y] of world.spots.dummies) {
    const dt = elapsed - (flashes.get(x + ":" + y) ?? -10);
    if (practicing() && s.training === "hit") marker(x, y - 31, elapsed);
    if (dt < 0.22) {
      ctx.fillStyle = "#fff2b8";
      ctx.fillRect(Math.round(x) - 2, Math.round(y) - 17, 4, 4);
      ctx.fillRect(Math.round(x) - 5, Math.round(y) - 16, 10, 2);
    }
  }
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i],
      age = elapsed - b.t;
    if (age > 0.34) {
      bursts.splice(i, 1);
      continue;
    }
    ctx.fillStyle = b.color;
    ctx.fillRect(
      Math.round(b.x + b.dx * age),
      Math.round(b.y + b.dy * age + 45 * age * age),
      age < 0.18 ? 2 : 1,
      2,
    );
  }
  if (!sandbox && !trials?.map) drawAmbient(ctx, ox, oy, w, h);
  if (trials?.map && !isEco()) {
    // Subtle dark medieval dungeon edge framing for depth
    ctx.fillStyle = "rgba(8, 12, 20, 0.24)";
    ctx.fillRect(ox, oy, w, 10);
    ctx.fillRect(ox, oy + h - 10, w, 10);
    ctx.fillRect(ox, oy, 10, h);
    ctx.fillRect(ox + w - 10, oy, 10, h);
  }
  const [wx, wy] = world.spots.wizard;
  for (let i = 0; !trials?.map && i < 5; i++) {
    const t = (elapsed * 0.55 + i * 0.2) % 1;
    ctx.fillStyle = t > 0.5 ? "#b3fff0" : "#71cbbd";
    ctx.fillRect(
      wx - 22 + Math.round(Math.sin(i * 5 + t * 3) * 9),
      wy - 9 - Math.round(t * 27),
      1 + (i % 2),
      2,
    );
  }
  if (mode === "intro") {
    const t = elapsed - sceneStart;
    ctx.fillStyle =
      "rgba(8,17,52," +
      (t < 8 ? 0.45 : Math.max(0, 0.45 - (t - 8) * 0.12)) +
      ")";
    ctx.fillRect(ox, oy, w, h);
    if (t < 6.3 && (t < 5 || Math.sin(t * 32) > -0.25) && crystal.complete) {
      const y = 469 + Math.round(Math.sin(t * 4) * 2);
      const glow = ctx.createRadialGradient(628, y, 2, 628, y, 35);
      glow.addColorStop(0, "#6ef3d99a");
      glow.addColorStop(1, "#63e3e000");
      ctx.fillStyle = glow;
      ctx.fillRect(592, y - 36, 72, 72);
      ctx.drawImage(crystal, 620, y - 8, 16, 16);
    }
    if (t > 7 && t < 10) {
      ctx.fillStyle =
        "rgba(8,13,17," + Math.max(0, 1 - Math.abs(t - 8.5) / 1.5) + ")";
      ctx.fillRect(ox, oy, w, h);
    }
  } else if (mode === "ending" && ending) {
    const t = elapsed - ending.start;
    const [ax, ay] = ending.altar;
    const progress = clamp(t / 5.2, 0, 1);
    const lift = Math.min(18, t * 4.2) + Math.round(Math.sin(t * 5) * 1.5);
    const cyGem = ay - 22 - lift;
    // Escalating luminous aura behind the restored crystal
    const radius = 24 + progress * 175;
    const aura = ctx.createRadialGradient(ax, cyGem, 2, ax, cyGem, radius);
    aura.addColorStop(0, "rgba(255, 250, 224, " + (0.55 + progress * 0.42) + ")");
    aura.addColorStop(0.32, "rgba(130, 255, 232, " + (0.38 + progress * 0.28) + ")");
    aura.addColorStop(0.65, "rgba(255, 219, 125, " + (0.2 + progress * 0.24) + ")");
    aura.addColorStop(1, "rgba(255, 224, 140, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(ox, oy, w, h);
    // Rotating golden & cyan light rays emanating from the crystal
    ctx.save();
    ctx.translate(ax, cyGem);
    for (let i = 0; i < 10; i++) {
      const a = t * 0.55 + (i * Math.PI) / 5;
      const rayLen = 28 + progress * 190 + (i % 2) * 26;
      ctx.fillStyle =
        i % 2
          ? "rgba(255, 236, 166, " + (0.14 + progress * 0.24) + ")"
          : "rgba(128, 255, 232, " + (0.12 + progress * 0.18) + ")";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.08) * rayLen, Math.sin(a - 0.08) * rayLen);
      ctx.lineTo(Math.cos(a + 0.08) * rayLen, Math.sin(a + 0.08) * rayLen);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Concentric expanding magical pulse waves
    for (const startAt of [0.5, 1.5, 2.75, 3.6]) {
      const age = t - startAt;
      if (age <= 0 || age > 1.7) continue;
      const r = 10 + age * 95;
      ctx.save();
      ctx.strokeStyle =
        startAt > 2.5
          ? "rgba(255, 240, 178, " + Math.max(0, 0.85 - age * 0.5) + ")"
          : "rgba(128, 255, 232, " + Math.max(0, 0.8 - age * 0.48) + ")";
      ctx.lineWidth = startAt > 2.5 ? 2 : 1;
      ctx.beginPath();
      ctx.arc(ax, cyGem, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Ascending glowing crystal sprite
    if (crystal.complete) {
      const scale = 1 + Math.min(0.45, progress * 0.45);
      const sz = Math.round(16 * scale);
      ctx.drawImage(crystal, Math.round(ax - sz / 2), Math.round(cyGem - sz / 2), sz, sz);
    }
    // Swirling golden & crystal magical motes rising across the square
    for (let i = 0; i < 32; i++) {
      const u = (t * (0.28 + (i % 5) * 0.07) + i * 0.19) % 1;
      const spread = 14 + u * (55 + progress * 75);
      const angle = t * (i % 2 ? 1.8 : -1.4) + i * 1.3;
      const mx = Math.round(ax + Math.cos(angle) * spread);
      const my = Math.round(ay - 6 - u * (75 + progress * 65));
      ctx.fillStyle =
        i % 3 === 0 ? "#ffffff" : i % 2 ? "#ffe28a" : "#7cffe0";
      ctx.fillRect(mx, my, i % 4 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
    }
    // Smooth warm golden-cream light transition into the Victory Screen
    if (t > 3.85) {
      const flashAlpha = clamp((t - 3.85) / 1.35, 0, 1);
      ctx.fillStyle = "rgba(255, 246, 212, " + flashAlpha + ")";
      ctx.fillRect(ox, oy, w, h);
    }
  } else if (mode === "play" && !sandbox) {
    const point = getGuidePoint();
    if (point) {
      const [x, y] = point;
      if (!trials?.map) marker(x, y - (s.stage === 5 ? 20 : 42), elapsed);
      drawPlayerGuideArrow(ctx, x, y);
    }
    drawWorldPrompt(ctx, ox, oy, w, h);
  }
  ctx.save();
  ctx.textAlign = "center";
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i],
      age = elapsed - p.t,
      life = p.life ?? 0.8;
    if (age > life) {
      particles.splice(i, 1);
      continue;
    }
    const rise = p.crit ? 22 : 19;
    const bounce =
      p.crit && age < 0.12
        ? Math.round(Math.sin((age / 0.12) * Math.PI) * 4)
        : 0;
    const tx = Math.round(p.x);
    const ty = Math.round(p.y - age * rise - bounce);
    ctx.font = (p.size ?? 12) + "px Pixel";
    ctx.fillStyle = p.crit ? "#241414" : "#342b25";
    ctx.fillText(p.label, tx + 1, ty + 1);
    if (p.crit) {
      ctx.fillText(p.label, tx - 1, ty);
      ctx.fillText(p.label, tx + 1, ty);
      ctx.fillText(p.label, tx, ty - 1);
    }
    ctx.fillStyle = p.crit && age < 0.08 ? "#ffffff" : p.color;
    ctx.fillText(p.label, tx, ty);
  }
  ctx.restore();
  ctx.resetTransform();
  renderMiniMap();
}

function getGuidePoint() {
  if (!s || sandbox) return null;
  if (trials?.active) return trials.guideTarget?.() || null;
  const target = targetKeys[s.stage];
  let point = target ? npcPos(target) : null;
  if (
    s.stage === 6 &&
    !trials?.active &&
    s.scene === "village" &&
    !trials?.f.crystal_restored
  )
    point = world.spots.gate;
  if (practicing() && s.training !== "talk") point = world.spots.dummies[2];
  return point;
}

function drawPlayerGuideArrow(ctx, gx, gy) {
  const dx = gx - s.x;
  const dy = gy - s.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 38) return;
  const angle = Math.atan2(dy, dx);
  const pulse = Math.sin(elapsed * 7) * 2.2;
  const radius = 21 + pulse;
  const ax = Math.round(s.x + Math.cos(angle) * radius);
  const ay = Math.round(s.y - 9 + Math.sin(angle) * radius);
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(angle);
  // Crisp pixel-art golden chevron with cyan core right beside the hero
  ctx.fillStyle = "#141a1c";
  ctx.beginPath();
  ctx.moveTo(7, 0);
  ctx.lineTo(-4, -6);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffe388";
  ctx.beginPath();
  ctx.moveTo(5, 0);
  ctx.lineTo(-3, -4);
  ctx.lineTo(-1, 0);
  ctx.lineTo(-3, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8cf7e6";
  ctx.fillRect(-1, -1, 3, 2);
  ctx.restore();
}

function drawWorldPrompt(ctx, ox, oy, w, h) {
  const target = getActiveInteractable();
  if (!target) return;
  const keyChar = touchDevice() ? "○" : "E";
  const shortLabel =
    target.label.length > 20 ? target.label.slice(0, 19) + "…" : target.label;
  const bob = Math.round(Math.sin(elapsed * 5.5) * 1.5);

  // Subtle pixel highlight ring at target feet so interactable stands out
  ctx.save();
  ctx.strokeStyle = "rgba(140, 247, 230, " + (0.55 + Math.sin(elapsed * 6) * 0.25) + ")";
  ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(target.x - 10), Math.round(target.y - 5), 20, 10);

  ctx.font = "8px Pixel";
  const textW = Math.ceil(ctx.measureText(shortLabel).width);
  const badgeW = 11;
  const boxW = badgeW + textW + 9;
  const boxH = 13;
  const bx = clamp(Math.round(target.x - boxW / 2), ox + 4, ox + w - boxW - 4);
  const by = clamp(
    Math.round(target.y - target.offsetY - boxH + bob),
    oy + 4,
    oy + h - boxH - 4,
  );

  // Pixel frame + drop shadow
  ctx.fillStyle = "#0e1516";
  ctx.fillRect(bx + 1, by + 1, boxW, boxH);
  ctx.fillStyle = "#152527";
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeStyle = "#8cf7e6";
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);

  // Key badge [○] / [E]
  ctx.fillStyle = "#244747";
  ctx.fillRect(bx + 2, by + 2, badgeW, boxH - 4);
  ctx.fillStyle = "#8cf7e6";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(keyChar, bx + 2 + badgeW / 2, by + boxH / 2 + 0.5);

  // Action text
  ctx.fillStyle = "#fff3cf";
  ctx.textAlign = "left";
  ctx.fillText(shortLabel, bx + badgeW + 5, by + boxH / 2 + 0.5);

  // Tiny downward pointer triangle
  const ptrX = clamp(Math.round(target.x), bx + 6, bx + boxW - 6);
  ctx.fillStyle = "#8cf7e6";
  ctx.fillRect(ptrX - 2, by + boxH, 5, 1);
  ctx.fillRect(ptrX - 1, by + boxH + 1, 3, 1);
  ctx.fillRect(ptrX, by + boxH + 2, 1, 1);
  ctx.restore();
}

let miniVillageThumb = null;
function renderMiniMap() {
  const wrap = $("minimap-wrap");
  const cv = $("minimap");
  if (!wrap || !cv || !s || mode !== "play") {
    if (wrap) wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  const titleEl = $("minimap-title");
  if (titleEl) titleEl.textContent = say("PETA", "MAP");
  const mctx = cv.getContext("2d");
  const mw = cv.width;
  const mh = cv.height;
  mctx.imageSmoothingEnabled = false;
  mctx.fillStyle = "#0e1a1c";
  mctx.fillRect(0, 0, mw, mh);

  const floor =
    s.scene === "tavern"
      ? tavern?.ground
      : trials?.map
        ? trials.ground()
        : world?.ground;
  if (!floor) return;

  const sx = mw / floor.width;
  const sy = mh / floor.height;

  if (s.scene === "village" && !trials?.map) {
    if (!miniVillageThumb) {
      miniVillageThumb = document.createElement("canvas");
      miniVillageThumb.width = mw;
      miniVillageThumb.height = mh;
      const tctx = miniVillageThumb.getContext("2d");
      tctx.imageSmoothingEnabled = false;
      tctx.drawImage(world.ground, 0, 0, mw, mh);
    }
    mctx.drawImage(miniVillageThumb, 0, 0);
    // Subtle dark glaze for crisp marker contrast
    mctx.fillStyle = "rgba(10, 20, 22, 0.28)";
    mctx.fillRect(0, 0, mw, mh);

    // Key landmarks: Tavern, Blacksmith Forge, Forest Portal
    const drawDot = (wx, wy, color, sz = 3) => {
      const mx = Math.round(wx * sx);
      const my = Math.round(wy * sy);
      mctx.fillStyle = "#101819";
      mctx.fillRect(mx - Math.floor(sz / 2) - 1, my - Math.floor(sz / 2) - 1, sz + 2, sz + 2);
      mctx.fillStyle = color;
      mctx.fillRect(mx - Math.floor(sz / 2), my - Math.floor(sz / 2), sz, sz);
    };
    drawDot(tavernDoor[0], tavernDoor[1], "#f5b864", 3);
    drawDot(world.spots.kael[0], world.spots.kael[1], "#ff8c5a", 3);
    drawDot(world.spots.gate[0], world.spots.gate[1], "#9b8cff", 4);
    for (const k of Object.keys(villagers)) {
      if (k === "kael") continue;
      const [nx, ny] = npcPos(k);
      drawDot(nx, ny, "#c7d8c5", 2);
    }
  } else {
    // Dungeon room or Tavern footprint
    mctx.drawImage(floor, 0, 0, mw, mh);
    mctx.fillStyle = "rgba(10, 15, 22, 0.25)";
    mctx.fillRect(0, 0, mw, mh);
    if (trials?.map) {
      for (const o of trials.objects) {
        const mx = Math.round(o.p[0] * sx);
        const my = Math.round(o.p[1] * sy);
        mctx.fillStyle =
          o.kind === "quest_item"
            ? "#8cf7e6"
            : o.kind === "exit"
              ? "#ffe28a"
              : o.kind === "entry"
                ? "#9fb6bd"
                : "#7ef2a6";
        mctx.fillRect(mx - 2, my - 2, 4, 4);
      }
      for (const e of trials.foes || []) {
        if (!e.hp) continue;
        const mx = Math.round(e.x * sx);
        const my = Math.round(e.y * sy);
        mctx.fillStyle = e.boss ? "#ff4e58" : "#ff866b";
        const sz = e.boss ? 5 : 3;
        mctx.fillRect(mx - Math.floor(sz / 2), my - Math.floor(sz / 2), sz, sz);
      }
    }
  }

  // Objective marker (blinking gold diamond)
  const guide = getGuidePoint();
  if (guide) {
    const gx = clamp(Math.round(guide[0] * sx), 3, mw - 4);
    const gy = clamp(Math.round(guide[1] * sy), 3, mh - 4);
    if (Math.sin(elapsed * 7) > -0.35) {
      mctx.fillStyle = "#101819";
      mctx.fillRect(gx - 3, gy - 3, 6, 6);
      mctx.fillStyle = "#ffe28a";
      mctx.fillRect(gx - 2, gy - 2, 4, 4);
    }
  }

  // Player dot (bright white + cyan border)
  const px = clamp(Math.round(s.x * sx), 2, mw - 3);
  const py = clamp(Math.round(s.y * sy), 2, mh - 3);
  mctx.fillStyle = "#101819";
  mctx.fillRect(px - 2, py - 2, 5, 5);
  mctx.fillStyle = "#8cf7e6";
  mctx.fillRect(px - 1, py - 1, 3, 3);
  mctx.fillStyle = "#ffffff";
  mctx.fillRect(px, py, 1, 1);
}
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.06, (ms - lastFrame) / 1000 || 0);
  lastFrame = ms;
  if (!overlay) elapsed += dt;
  update(dt);
  render(dt);
}
requestAnimationFrame(frame);

let tavernPromise,
  changingScene = false;
function loadTavern() {
  tavernPromise ??= makeTavern()
    .then((room) => {
      tavern = room;
    })
    .catch((error) => {
      tavernPromise = null;
      throw error;
    });
  return tavernPromise;
}
function setupVillagers() {
  if(trials?.active){villagers={};return}
  villagers =
    s.scene === "tavern"
      ? makeVillagers({ ...tavern.spots, courier: [211, 176] }, blocked, {
          courier: { type: "stationary" },
          mira: {
            type: "routine",
            visits: [
              [129, 117, 2.5],
              [139, 127, 2],
              [118, 120, 2],
            ],
          },
        })
      : makeVillagers(
          {
            ...world.spots,
            mira: null,
            gardener: [303, 493],
            fisherman: fishermanHome,
          },
          blocked,
          {
            gardener: {
              type: "routine",
              visits: [
                [289, 495, 2.5],
                [270, 493, 2],
                [285, 497, 2.5],
              ],
            },
            fisherman: { type: "stationary" },
          },
        );
}
function activityNear() {
  if (trials?.active || sandbox || changingScene || seated) return null;
  if (s.scene === "tavern") {
    const seat = seats.find((p) => distance(s.x, s.y, p) < 24);
    if (seat) return { kind: "seat", seat, label: t("text.sit.at.the.table") };
  }
  return nearbyActivity(s, (p) => distance(s.x, s.y, p), {
    tavernDoor,
    roomExit,
  });
}
async function door(enter) {
  if (changingScene) return;
  changingScene = true;
  try {
    if (enter) await loadTavern();
    s.scene = enter ? "tavern" : "village";
    [s.x, s.y] = enter ? roomEntry : [292, 330];
    [cx, cy] = [s.x, s.y];
    combo.reset();
    setAction("idle");
    resetInput();
    setupVillagers();
    updatePrompt();
    updateLocation();
    sound("door");
    save();
    $("game").classList.remove("door-fade");
    void $("game").offsetWidth;
    $("game").classList.add("door-fade");
  } catch {
    toast(t("text.the.tavern.could.not.load.try.the.door.again"));
  } finally {
    changingScene = false;
  }
}
function returnToVillage() {
  s.returnedToVillage = true;
  s.scene = "village";
  [s.x, s.y] = [640, 129];
  [cx, cy] = [s.x, s.y];
  closeModal();
  setupVillagers();
  enterWorld(false);
}
function welcome() {
  popup(
    "welcome",
    "<h2>" +
      t("text.the.golden.hearth") +
      "</h2>" +
      "<p>" +
      t("text.welcome.to.my.table") +
      "</p>",
    [
      [t("tavern.orderFood"), () => foodMenu()],
      [t("text.buy.potion"), () => shop()],
      [t("text.leave"), closeModal],
    ],
  );
}
function foodMenu(message = t("text.choose.a.meal.to.take.to.a.table")) {
  const discountHtml = s.tavernDiscount
    ? '<p class="discount-note">' + t("tavern.discountActive") + "</p>"
    : "";
  popup(
    "food",
    "<h2>" +
      t("tavern.orderFood") +
      "</h2>" +
      "<p>" +
      t("inventory.goldLabel") +
      " " +
      s.gold +
      "</p>" +
      discountHtml +
      "<p>" +
      message +
      "</p>",
    [[t("text.back"), welcome]],
  );
  const panel = $("modal");
  for (const meal of meals) {
    const price = mealPrice(meal, s.tavernDiscount);
    const button = document.createElement("button");
    button.className = "meal-btn";
    button.innerHTML =
      '<img src="actors/' +
      meal.id +
      '.png" alt="">' +
      '<span class="meal-meta"><span class="meal-head">' +
      meal.name +
      " · " +
      t("tavern.mealPrice", { price }) +
      " · " +
      t("item.hpGain") +
      meal.hp +
      '</span><span class="meal-sub">' +
      meal.role +
      "</span></span>";
    button.onclick = () => {
      if (s.gold < price) {
        sound("unavailable");
        foodMenu(t("text.you.need.more.gold"));
        return;
      }
      s.gold -= price;
      s.food[meal.id]++;
      save();
      hud();
      sound("purchase");
      closeModal();
      toast(t("tavern.packOrBagHint"), 4);
    };
    panel.insertBefore(button, panel.lastElementChild);
  }
}
function dining() {
  document.body.classList.toggle("seated", Boolean(seated));
  const bar = $("dining");
  bar.replaceChildren();
  bar.hidden = !seated;
  if (!seated) return;
  for (const meal of meals.filter((m) => s.food[m.id] > 0)) {
    const b = document.createElement("button");
    b.textContent =
      t("tavern.eatFood") +
      " · " +
      meal.name +
      (meal.buff ? " (" + buffSpecs[meal.buff.id].shortLabel + ")" : "");
    b.onclick = () => {
      if (bite) return;
      s.food[meal.id]--;
      const result = applyMealEffect(s, meal);
      save();
      hud();
      bite = { meal, start: elapsed, ...result };
      sound(result.buff ? "buff" : "eat");
      bar.hidden = true;
    };
    bar.append(b);
  }
  const b = document.createElement("button");
  b.textContent = t("text.stand.up");
  b.onclick = () => {
    seated = null;
    dining();
    updatePrompt();
  };
  bar.append(b);
}
function shop(message = t("text.mira.stocks.remedies.for.travelers")) {
  const price = potionPrice(s.tavernDiscount);
  const discountHtml = s.tavernDiscount
    ? '<p class="discount-note">' + t("tavern.discountActive") + "</p>"
    : "";
  popup(
    "shop",
    "<h2>" +
      t("text.golden.hearth.shop") +
      "</h2>" +
      "<p>" +
      t("inventory.goldLabel") +
      " " +
      s.gold +
      "</p>" +
      discountHtml +
      '<div class="shop-item">' +
      '<img src="actors/potion.png" alt="">' +
      "<div>" +
      "<h3>" +
      t("item.healthPotion") +
      "</h3>" +
      "<p>" +
      t("shop.potionPriceLine", { price }) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<p role="status">' +
      message +
      "</p>",
    [
      [
        t("shop.buyPotion"),
        () => {
          if (s.gold < price) {
            sound("unavailable");
            shop(t("shop.needGold", { price }));
            return;
          }
          s.gold -= price;
          s.potions++;
          save();
          hud();
          sound("purchase");
          shop(t("text.purchased.one.health.potion"));
        },
      ],
      [t("text.back"), welcome],
    ],
  );
}
function sideConversation(npc) {
  const garden = npc === "gardener",
    key = garden ? "gardenQuest" : "fishingQuest";
  const title = garden
    ? t("text.mira.s.garden")
    : t("text.the.fisherman.s.request");
  const offer = garden
    ? t("text.would.you.water.three.of.our.plants.look.for")
    : t("text.will.you.catch.two.fish.for.supper.cast.from");
  const rewardLine = garden
    ? t("side.garden.rewardLine")
    : t("side.fishing.rewardLine");
  const active = garden
    ? t("text.water.the.plants") + " " + s.watered.filter(Boolean).length + "/3"
    : t("text.fish.caught") + " " + s.fishCaught + "/2";
  if (s[key] === sideStates.START) {
    conversation([[npc, offer]], () =>
      popup(
        "side-offer",
        "<h2>" +
          title +
          "</h2><p>" +
          offer +
          '</p><p class="reward-preview">' +
          rewardLine +
          "</p>",
        [
          [
            t("text.accept"),
            () => {
              s[key] = sideStates.ACTIVE;
              save();
              closeModal();
              sound("quest");
              toast(active);
            },
          ],
          [t("text.later"), closeModal],
        ],
      ),
    );
  } else if (s[key] === sideStates.READY) {
    conversation(
      [
        [
          npc,
          garden ? t("side.garden.turnIn") : t("side.fishing.turnIn"),
        ],
      ],
      () => {
        if (!claimSideQuestReward(s, key)) return;
        save();
        hud();
        sound("sideComplete");
        showMilestone(
          t("milestone.sideTitle"),
          garden ? t("text.mira.s.garden") : t("text.the.fisherman.s.request"),
        );
        toast(
          garden
            ? t("side.garden.completeToast")
            : t("side.fishing.completeToast"),
          4.5,
        );
      },
    );
  } else
    conversation([
      [
        npc,
        s[key] === sideStates.DONE
          ? garden
            ? t("side.garden.tipRepeat")
            : t("side.fishing.tipRepeat")
          : active,
      ],
    ]);
}
function useActivity(use) {
  if (changingScene || combo.current) return;
  if (use.kind === "seat") {
    seated = use.seat;
    document.body.classList.add("seated");
    resetInput();
    setAction("idle");
    dining();
    $("prompt").textContent = "";
    return;
  }
  if (use.kind === "door" || use.kind === "exit") {
    door(use.kind === "door");
    return;
  }
  resetInput();
  if (use.kind === "water") {
    activity = { kind: "water", index: use.plot, start: elapsed };
    const [x, y] = plantSpots[use.plot];
    facing =
      Math.abs(x - s.x) > Math.abs(y - s.y)
        ? x < s.x
          ? "left"
          : "right"
        : y < s.y
          ? "up"
          : "down";
    setAction("watering");
    sound("watering");
  } else startFishing();
}
function startFishing() {
  activity = {
    kind: "fish",
    start: elapsed,
    bite: false,
    biteAt: 1.1 + s.fishCaught * 0.23,
  };
  facing = "left";
  setAction("fishing");
  $("fish-message").textContent = t("text.waiting.for.a.bite");
  $("fish-count").textContent =
    t("text.fish.caught") + " " + s.fishCaught + "/2";
  $("fish-pin").style.left = "0%";
  fishControls().hidden = false;
  sound("cast");
}
function stopFishing() {
  if (activity?.kind !== "fish" && sideResult?.kind !== "fish") return;
  activity = sideResult = null;
  fishControls().hidden = true;
  setAction("idle");
}
function reel() {
  if (activity?.kind !== "fish") return;
  const position = (elapsed - activity.start - activity.biteAt) / 0.95;
  resolveFishing(position >= 0.56 && position <= 0.8);
}
function resolveFishing(success) {
  if (success) {
    s.fishCaught++;
    if (s.fishCaught === 2) s.fishingQuest = sideStates.READY;
    save();
    sound("fishCaught");
  } else sound("unavailable");
  sideResult = { kind: "fish", success, until: elapsed + 1.4 };
  activity = null;
  $("fish-count").textContent =
    t("text.fish.caught") + " " + s.fishCaught + "/2";
  $("fish-message").textContent = success
    ? s.fishCaught === 2
      ? t("text.caught.one.return.to.fisher.bram")
      : t("text.caught.one.interact.to.cast.again")
    : t("text.the.fish.got.away.interact.to.try.again");
  setAction("idle");
}
function updateActivity() {
  if (sideResult) {
    if (elapsed >= sideResult.until) stopFishing();
    return;
  }
  const age = elapsed - activity.start;
  if (activity.kind === "water") {
    const [x, y] = plantSpots[activity.index];
    if (age > 0.32 && !activity.splash) {
      activity.splash = true;
      burst(x, y - 5, "#9ae5f1", 12);
    }
    if (age > 0.78) {
      s.watered[activity.index] = true;
      const count = s.watered.filter(Boolean).length;
      if (count === 3) s.gardenQuest = sideStates.READY;
      save();
      toast(
        t("text.water.the.plants") +
          " " +
          count +
          "/3" +
          (count === 3 ? " " + t("text.return.to.the.gardener") : ""),
      );
      activity = null;
      setAction("idle");
    }
    return;
  }
  const position = (age - activity.biteAt) / 0.95;
  if (position >= 0 && !activity.bite) {
    activity.bite = true;
    sound("bite");
    $("fish-message").textContent = t("text.bite.reel.in.the.green.zone");
  }
  $("fish-pin").style.left = clamp(position, 0, 1) * 100 + "%";
  if (position > 1) resolveFishing(false);
}
function drawActivities(ctx) {
  if (activity?.kind === "water") {
    const [x, y] = plantSpots[activity.index];
    const age = elapsed - activity.start;
    if (age > 0.23)
      for (let i = 0; i < 6; i++) {
        const phase = (age * 2 + i / 6) % 1;
        ctx.fillStyle = i % 2 ? "#a9e7f1" : "#59acc5";
        ctx.fillRect(
          Math.round(s.x + (x - s.x) * phase + (i % 3)),
          Math.round(s.y - 15 + (y - s.y + 14) * phase * phase),
          1,
          2,
        );
      }
  }
  if (sideResult?.kind === "fish") {
    const age = 1.4 - (sideResult.until - elapsed);
    if (sideResult.success && fishIcon.complete)
      ctx.drawImage(
        fishIcon,
        Math.round(s.x - 8),
        Math.round(s.y - 40 - 6 * Math.sin(age * 3)),
        16,
        16,
      );
    else {
      ctx.fillStyle = "#a3d7d5";
      ctx.fillRect(239 - age * 6, 842, 5, 1);
      ctx.fillRect(245 + age * 6, 844, 4, 1);
    }
  }
  for (const [i, [x, y]] of plantSpots.entries()) {
    if (s.watered[i]) {
      ctx.fillStyle = "#55452f";
      ctx.fillRect(x - 5, y - 2, 10, 2);
      ctx.fillStyle = "#a9d57e";
      ctx.fillRect(x - 3, y - 10, 2, 3);
      ctx.fillRect(x + 1, y - 12, 2, 2);
    } else if (s.gardenQuest === sideStates.ACTIVE)
      marker(x, y - 31, elapsed + i * 0.16);
  }
  const [x, y] = fishSpot;
  const on = activity?.kind === "fish";
  if (s.fishingQuest === sideStates.ACTIVE && !on) marker(x, y - 24, elapsed);
  for (const id of ["gardener", "fisherman"]) {
    const badge = villagerQuestBadge(id, s);
    if (!badge || !villagers[id]) continue;
    const vx = Math.round(villagers[id].x);
    const vy = Math.round(villagers[id].y - 42 + Math.sin(elapsed * 4.5) * 2);
    ctx.fillStyle = "#2b251c";
    ctx.fillRect(vx - 3, vy - 1, 7, 10);
    ctx.fillStyle = badge === "ready" ? "#7cffe0" : "#ffe180";
    ctx.fillRect(vx - 1, vy, 3, 5);
    ctx.fillRect(vx - 1, vy + 6, 3, 2);
  }
  for (let i = 0; i < 2; i++) {
    const age = (elapsed * 0.52 + i * 0.47) % 1,
      r = Math.round(3 + age * (on ? 10 : 6));
    ctx.fillStyle = on && activity.bite ? "#d7f5cb" : "#79baa8";
    const cast = on ? clamp((elapsed - activity.start) / 0.48, 0, 1) : 1;
    const bx = Math.round(s.x - 11 + (242 - (s.x - 11)) * cast);
    const by = Math.round(
      s.y - 15 + (843 - (s.y - 15)) * cast - Math.sin(cast * Math.PI) * 13,
    );
    if (on && i === 0) {
      const length = Math.hypot(bx - (s.x - 11), by - (s.y - 15));
      ctx.fillStyle = "#a9bbaa";
      for (let j = 0; j < length; j += 2) {
        const u = j / length;
        ctx.fillRect(
          Math.round((s.x - 11) * (1 - u) + bx * u),
          Math.round((s.y - 15) * (1 - u) + by * u + Math.sin(u * Math.PI) * 2),
          1,
          1,
        );
      }
    }
    ctx.fillRect(bx - r, by - 2, r * 2, 1);
    ctx.fillRect(bx - r, by + 2, r * 2, 1);
    if (on) {
      ctx.fillStyle = activity.bite ? "#ffc06b" : "#ed8468";
      ctx.fillRect(
        bx - 1,
        by - 4 - Math.round(Math.sin(elapsed * 8) * 1.8),
        3,
        4,
      );
    }
  }
}
function renderTavern(dt, w, h) {
  const smooth = 1 - Math.exp(-dt * 7);
  cx += (s.x - cx) * smooth;
  cy += (s.y - cy) * smooth;
  const offset = (pos, area, view) =>
    Math.round(
      view > area ? (area - view) / 2 : clamp(pos - view / 2, 0, area - view),
    );
  const ox = offset(cx, tavern.width, w),
    oy = offset(cy, tavern.height, h);
  ctx.setTransform(1, 0, 0, 1, -ox, -oy);
  ctx.fillStyle = "#101817";
  ctx.fillRect(ox, oy, w, h);
  ctx.drawImage(tavern.ground, 0, 0);
  const people = [...tavern.objects];
  for (const npc of Object.values(villagers))
    people.push({
      y: npc.y,
      draw: () =>
        drawActor(
          ctx,
          npc.id,
          npc.x,
          npc.y,
          npc.direction,
          npc.action,
          npc.phase,
        ),
    });
  const [px, py] = seated || [s.x, s.y];
  people.push({
    y: py,
    draw: () => {
      const chewing = bite ? Math.sin((elapsed - bite.start) * 19) : 0;
      drawActor(
        ctx,
        "player",
        px,
        py + (seated ? 3 : 0) + Math.round(chewing),
        seated ? "up" : facing,
        seated ? "idle" : action,
        elapsed - actionStart,
      );
      if (seated) {
        const meal = bite?.meal || meals.find((m) => s.food[m.id] > 0);
        if (meal && foodArt[meal.id].complete)
          ctx.drawImage(
            foodArt[meal.id],
            px - 7,
            py - 28 + (bite ? Math.round(chewing * 3) : 0),
            14,
            11,
          );
      }
    },
  });
  people.sort((a, b) => a.y - b.y);
  for (const p of people) p.draw(ctx, elapsed);
  const hearthR = 68 + Math.sin(elapsed * 7.5) * 4;
  const glow = ctx.createRadialGradient(391, 101, 5, 391, 101, hearthR);
  glow.addColorStop(0, "rgba(235, 140, 55, 0.25)");
  glow.addColorStop(1, "rgba(204, 102, 51, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(318, 28, 146, 146);
  drawWorldPrompt(ctx, ox, oy, w, h);
  ctx.resetTransform();
  renderMiniMap();
}
$("reel").onclick = reel;
$("cancel-fishing").onclick = stopFishing;

function drawAmbient(ctx, ox = 0, oy = 0, w = 480, h = 272) {
  if (mode === "intro") return;
  const eco = isEco();
  const smith = villagers.kael;
  if (
    smith?.action === "idle" &&
    Math.hypot(smith.x - 1005, smith.y - 738) < 36
  ) {
    const phase = (elapsed * 0.8) % 1;
    if (phase < 0.23)
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "#ffd184";
        ctx.fillRect(
          1005 + Math.round((i - 2) * phase * 16),
          729 - Math.round(Math.sin(phase * 9) * i * 2),
          2,
          1,
        );
      }
  }
  const x = 955,
    y = 722;
  for (let i = 0; i < 5; i++) {
    const phase = (elapsed * 0.8 + i * 0.193) % 1;
    ctx.fillStyle = phase < 0.48 ? "#f5be70" : "#aa7048";
    ctx.fillRect(
      x + Math.round(Math.sin(i * 4 + phase * 3) * 9),
      y - Math.round(phase * 19),
      phase < 0.4 ? 2 : 1,
      1,
    );
  }
  // Warm village landmark lantern pools (only when in viewport and High quality)
  if (!eco) {
    const lights = [
      [292, 294, 42, "rgba(255, 198, 112, 0.16)"], // Golden Hearth window glow
      [628, 504, 48, trials?.f.crystal_restored ? "rgba(124, 255, 224, 0.22)" : "rgba(255, 212, 134, 0.14)"], // Square / Altar
      [955, 722, 46, "rgba(255, 146, 74, 0.2)"], // Blacksmith forge
      [1009, 306, 44, "rgba(116, 236, 218, 0.18)"], // Wizard Elric's cottage
    ];
    for (const [lx, ly, r, color] of lights) {
      if (lx + r < ox || lx - r > ox + w || ly + r < oy || ly - r > oy + h)
        continue;
      const pulse = r + Math.sin(elapsed * 4.2 + lx) * 2.5;
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, pulse);
      g.addColorStop(0, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(lx - pulse, ly - pulse, pulse * 2, pulse * 2);
    }
  }
  // Pond water shimmer & gentle underwater fish silhouette near Fisherman's Pond
  if (ox < 340 && oy + h > 800) {
    for (let i = 0; i < (eco ? 3 : 6); i++) {
      const blink = Math.sin(elapsed * 3.5 + i * 1.9);
      if (blink > 0.35) {
        ctx.fillStyle = "#b8ece4";
        ctx.fillRect(216 + ((i * 23) % 78), 838 + ((i * 11) % 34), 3, 1);
      }
    }
    const fx = Math.round(244 + Math.sin(elapsed * 0.55) * 18);
    const fy = Math.round(856 + Math.cos(elapsed * 0.8) * 5);
    ctx.fillStyle = "rgba(28, 68, 72, 0.55)";
    ctx.fillRect(fx, fy, 4, 2);
    ctx.fillRect(fx + (Math.cos(elapsed * 0.55) >= 0 ? -2 : 4), fy, 2, 1);
  }
  // Floating ambient village particles (golden sunlit motes, crimson ash during invasion, crystal sparkles when restored)
  const moteCount = eco ? 7 : 16;
  const invading = Boolean(trials?.invasion);
  const restored = Boolean(trials?.f.crystal_restored);
  for (let i = 0; i < moteCount; i++) {
    const u = (elapsed * (0.06 + (i % 4) * 0.018) + i * 0.27) % 1;
    const px = Math.round(
      ox + (((i * 83 + elapsed * (invading ? -14 : 7)) % w) + w) % w,
    );
    const py = Math.round(oy + (invading ? u : 1 - u) * h);
    ctx.fillStyle = invading
      ? i % 2
        ? "#ff9b6a"
        : "#d95b4c"
      : restored && i % 3 === 0
        ? "#8efae8"
        : i % 2
          ? "#fff2ba"
          : "#d8e6a8";
    ctx.fillRect(px, py, 1, 1);
  }
  // Living NPC proximity greeting glint
  if (mode === "play" && !dialog) {
    const nearId = nearest();
    if (nearId && villagers[nearId]) {
      const [nx, ny] = npcPos(nearId);
      const bob = Math.round(Math.sin(elapsed * 6) * 1.2);
      ctx.fillStyle = restored ? "#8efae8" : "#fff0b6";
      ctx.fillRect(Math.round(nx) - 1, Math.round(ny - 34 + bob), 2, 2);
    }
  }
}
