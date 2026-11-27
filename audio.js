// Create one instance for the game. Scene names and effect keys are listed below.
export const effects = {
  eat: ["hit_punch", 0.16, 1.65],
  hover: ["ui_select", 0.22],
  click: ["ui_confirm", 0.42],
  dialogue: ["ui_select", 0.13, 0.82, 85],
  npc: ["coin_bell", 0.32],
  sword: ["hit_sword", 0.4, 1.2],
  thrust: ["hit_sword", 0.33, 1.56],
  heavy: ["hit_sword", 0.48, 0.79],
  finisher: ["hit_sword", 0.47, 1.05, 35, ["magic_sparkle", 0.13, 1.4]],
  enemyHit: ["hit_hurt", 0.33, 0.84],
  defeat: ["hit_defeated", 0.39, 0.92],
  sideComplete: ["jingle_level_up", 0.36, 1.15],
  door: ["ui_back", 0.29, 0.69, 180],
  purchase: ["coin_classic", 0.3, 1.13, 80],
  unavailable: ["ui_error", 0.24, 0.94, 150],
  watering: ["water_pour", 0.48, 1, 250],
  step: ["land_thud", 0.095, 1.5, 140],
  woodStep: ["hit_punch", 0.075, 1.48, 140],
  cast: ["jump_double", 0.24, 1.21, 250],
  bite: ["ui_select", 0.36, 1.55, 150],
  fishCaught: ["powerup_rise", 0.33, 1.32],
  pond: ["water_pour", 0.11, 0.65, 3500],
  hearth: ["land_thud", 0.09, 0.6, 3000],
  forge: ["hit_punch", 0.105, 0.63, 2600],
  dummy: ["hit_punch", 0.57],
  dodge: ["jump_classic", 0.32, 0.85],
  item: ["coin_ring", 0.42],
  quest: ["jingle_level_up", 0.48],
  crystal: ["magic_sparkle", 0.38],
  potion: ["powerup_rise", 0.36, 1.18, 60, ["magic_sparkle", 0.16, 1.32]],
  buff: ["magic_sparkle", 0.3, 1.24],
  gate: ["powerup_charge", 0.45, 0.85],
  victoryPulse: ["magic_sparkle", 0.34, 1.12, 80],
  victoryRise: ["powerup_charge", 0.42, 1.04, 100, ["magic_sparkle", 0.24, 1.32]],
  victoryBurst: ["magic_teleport", 0.34, 1.12, 100, ["jingle_victory", 0.58, 1]],
  starChime: ["coin_bell", 0.26, 1.24, 40],
  milestone: ["jingle_level_up", 0.42, 1.06, 120, ["magic_sparkle", 0.18, 1.28]],
  dungeonDrip: ["water_pour", 0.08, 0.52, 4200],
  victory: ["jingle_victory", 0.55],
};
const pitchVariedEffects = new Set([
  "sword",
  "thrust",
  "heavy",
  "finisher",
  "enemyHit",
  "dummy",
  "dodge",
]);
const titleTrack = ["rpgchip01_title_screen.ogg", "title-browser-fallback.m4a"];
const scenes = {
  menu: { gain: 0.6, brightness: 17000, files: titleTrack },
  opening: { gain: 0.32, brightness: 2500, files: titleTrack },
  village: { gain: 0.44, brightness: 7600, files: titleTrack },
  training: { gain: 0.55, brightness: 12000, files: titleTrack },
  tavern: { gain: 0.41, brightness: 2200, files: titleTrack },
  dungeon: { gain: 0.48, brightness: 3600, files: titleTrack },
  boss: { gain: 0.62, brightness: 15000, files: titleTrack },
  victory: { gain: 0.58, brightness: 18000, files: titleTrack },
  complete: { gain: 0, brightness: 7600, files: [] },
};
export class MissionAudio {
  constructor() {
    this.cache = new Map();
    this.last = new Map();
    this.scene = "menu";
    this.voices = 0;
    this.music = 0.6;
    this.sfx = 0.7;
    this.muted = false;
  }
  // Call directly inside a trusted pointerup, click or keydown.
  async unlock() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.bgm = this.ctx.createGain();
      this.fx = this.ctx.createGain();
      this.tone = this.ctx.createBiquadFilter();
      this.tone.type = "lowpass";
      this.bgm.connect(this.tone);
      this.tone.connect(this.master);
      this.fx.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.bgm.gain.value = 0;
      this.mix();
    }
    await this.ctx.resume();
    return this.syncMusic();
  }
  mix() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 1, t, 0.012);
    this.fx.gain.setTargetAtTime(this.sfx, t, 0.015);
    const scene = scenes[this.scene];
    this.bgm.gain.setTargetAtTime(this.music * scene.gain, t, 0.15);
    this.tone.frequency.setTargetAtTime(scene.brightness, t, 0.23);
  }
  async setScene(name) {
    if (!Object.hasOwn(scenes, name))
      throw Error("Unknown audio scene: " + name);
    this.scene = name;
    this.mix();
    return this.syncMusic();
  }
  load(file) {
    if (!this.cache.has(file)) {
      const result = (async () => {
        const response = await fetch(
          new URL("./assets/" + file, import.meta.url),
        );
        if (!response.ok) throw Error("Audio asset unavailable: " + file);
        const buffer = await this.ctx.decodeAudioData(
          await response.arrayBuffer(),
        );
        if (file.endsWith(".ogg") || file.endsWith(".m4a")) {
          // The supplied recording has an abrupt boundary. Taper both edges over 4 ms.
          const n = Math.round(buffer.sampleRate * 0.004);
          for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
            const data = buffer.getChannelData(ch);
            for (let i = 0; i < n; i++) {
              data[i] *= i / n;
              data[data.length - 1 - i] *= i / n;
            }
          }
        }
        return buffer;
      })().catch((error) => {
        this.cache.delete(file);
        throw error;
      });
      this.cache.set(file, result);
    }
    return this.cache.get(file);
  }
  async syncMusic() {
    clearTimeout(this.stopTimer);
    const scene = scenes[this.scene];
    const id = scene.files[0];
    if (!id) {
      this.stopTimer = setTimeout(() => {
        if (!scenes[this.scene].files.length) this.stopTrack();
      }, 1000);
      return;
    }
    if (this.ctx?.state !== "running" || this.track?.id === id) return;
    let buffer;
    for (const file of [...new Set([...scene.files, ...titleTrack])]) {
      try {
        buffer = await this.load(file);
        break;
      } catch {}
    }
    if (
      !buffer ||
      this.ctx.state !== "running" ||
      scenes[this.scene].files[0] !== id ||
      this.track?.id === id
    )
      return;
    const old = this.track;
    const source = this.ctx.createBufferSource(),
      gain = this.ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    gain.connect(this.bgm);
    const at = this.ctx.currentTime;
    gain.gain.value = old ? 0 : 1;
    if (old) {
      old.gain.gain.setTargetAtTime(0, at, 0.085);
      gain.gain.setTargetAtTime(1, at, 0.11);
      old.source.stop(at + 0.48);
    }
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    this.track = { id, source, gain };
    source.start();
  }
  stopTrack() {
    if (!this.track) return;
    this.track.source.stop();
    this.track = null;
  }
  async play(key) {
    const definition = effects[key];
    if (!definition || this.ctx?.state !== "running" || this.muted) return;
    const [name, volume, rate = 1, gap = 35, layer] = definition;
    const now = performance.now();
    if (now - (this.last.get(key) ?? -Infinity) < gap) return;
    this.last.set(key, now);
    // Apply +/-5% pitch jitter on repetitive combat cues.
    const pitchFactor = pitchVariedEffects.has(key)
      ? 0.95 + Math.random() * 0.1
      : 1;
    const isCurrent = () =>
      !this.muted && this.ctx.state === "running" && this.last.get(key) === now;
    await Promise.all(
      [[name, volume, rate], ...(layer ? [layer] : [])].map(
        async ([clip, level, speed]) => {
          const buffer = await this.load(
            (clip === "water_pour" ? "" : "bitcade_") + clip + ".wav",
          ).catch(() => null);
          if (!buffer || !isCurrent() || this.voices >= 9) return;
          const src = this.ctx.createBufferSource(),
            gain = this.ctx.createGain();
          src.buffer = buffer;
          if (src.playbackRate && typeof src.playbackRate.value === "number") {
            try {
              const targetRate = Math.max(
                0.25,
                Math.min(4, speed * pitchFactor),
              );
              src.playbackRate.value = targetRate;
            } catch {
              src.playbackRate.value = speed;
            }
          }
          gain.gain.value = level;
          src.connect(gain);
          gain.connect(this.fx);
          this.voices++;
          src.onended = () => {
            this.voices--;
            src.disconnect();
            gain.disconnect();
          };
          src.start();
        },
      ),
    );
  }
}
