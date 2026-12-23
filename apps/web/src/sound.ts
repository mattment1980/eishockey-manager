/**
 * Soundkulisse (AP 1, 29.11.2026): Klick in der Reiterleiste, Hallengeräusche im Live-Spiel, leise Hintergrundmusik.
 *
 * - Dateien liegen im Paket (`public/sounds/`), Zuordnung nur hier (analog `images.ts`).
 * - Drei Kanäle mit eigener Lautstärke und eigenem Schalter: Musik, Spiel, Klick.
 * - Browser erlauben Ton erst nach dem ersten Klick: `unlock()` hängt sich an die erste Eingabe.
 * - Musik läuft leise, solange das Spiel offen ist (Playlist in `MUSIC`, weitere Songs einfach ergänzen);
 *   im Live-Spiel wird sie zusätzlich abgesenkt.
 * - Alles über Web Audio (Lautstärke funktioniert so auch auf dem iPhone, Schleifen ohne Lücke).
 */
import { loadSoundSettings, saveSoundSettings } from './store/persistence.ts';

const BASE = `${import.meta.env.BASE_URL}sounds/`;

export type Sfx = 'click' | 'whistle' | 'buzzer' | 'horn' | 'crowdGoal';

/** Einzelgeräusche */
const SFX: Record<Sfx, string> = {
  click: 'ui/click.mp3',
  whistle: 'match/whistle.mp3',
  buzzer: 'match/period-buzzer.mp3',
  horn: 'match/goal-horn.mp3',
  crowdGoal: 'match/crowd-goal.mp3',
};
/** Hallenrauschen als Schleife im Live-Spiel */
const AMBIENCE = 'match/crowd-ambience.mp3';
/** Hintergrundmusik (Playlist, läuft reihum) */
const MUSIC = ['music/song1.mp3'];

/** Eigenes Stück zur Meisterfeier (P-31); null = die normale Musik läuft weiter */
const PARTY_MUSIC: string | null = null;

/** Grundpegel je Kanal bei Regler 100 % – Musik bewusst leise */
const LEVEL = { music: 0.22, game: 0.9, click: 0.5 };
/** Musik im Live-Spiel: Anteil des normalen Pegels */
const MUSIC_LIVE = 0.3;
/** Musik der Meisterfeier: Verstärkung gegenüber der leisen Hintergrundmusik */
const PARTY_GAIN = 2.5;
/** Hallenrauschen: ruhig bzw. bei vollem Druck (Anteil des Spielkanals) */
const AMBIENCE_MIN = 0.35;
const AMBIENCE_MAX = 0.75;

export interface SoundSettings {
  music: boolean;
  game: boolean;
  click: boolean;
  volume: { music: number; game: number; click: number };
}
export const DEFAULT_SOUND: SoundSettings = { music: true, game: true, click: true, volume: { music: 0.6, game: 0.8, click: 0.6 } };

function readSettings(): SoundSettings {
  const s = loadSoundSettings() as Partial<SoundSettings> | null;
  return { ...DEFAULT_SOUND, ...(s ?? {}), volume: { ...DEFAULT_SOUND.volume, ...(s?.volume ?? {}) } };
}

class SoundEngine {
  settings: SoundSettings = readSettings();
  private ctx: AudioContext | null = null;
  private gains: { music: GainNode; game: GainNode; click: GainNode } | null = null;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private musicEl: HTMLAudioElement | null = null;
  private musicIdx = 0;
  private partyEl: HTMLAudioElement | null = null;
  private party = false;
  private live = false;
  private ambience: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private ambienceWanted = false;
  private ambienceLevel = 0;
  private listeners = new Set<() => void>();

  /** Erster Klick/Taste: Audio starten (Browser-Regel) */
  unlock = () => {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      const mk = () => { const g = ctx.createGain(); g.connect(ctx.destination); return g; };
      this.ctx = ctx;
      this.gains = { music: mk(), game: mk(), click: mk() };
      this.applyGains(true);
      for (const f of Object.values(SFX)) void this.buffer(f);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.syncMusic();
    if (this.ambienceWanted) this.startAmbience();
  };

  /** Lädt die Datei einmal und hält sie als Puffer */
  private buffer(file: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(file);
    if (!p) {
      const ctx = this.ctx!;
      p = fetch(BASE + file)
        .then((r) => r.arrayBuffer())
        .then((b) => new Promise<AudioBuffer>((res, rej) => ctx.decodeAudioData(b, res, rej)))
        .catch(() => null);
      this.buffers.set(file, p);
    }
    return p;
  }

  // ---------------------------------------------------------------- Einstellungen

  subscribe(fn: () => void): () => void { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }

  update(patch: Partial<SoundSettings>) {
    this.settings = { ...this.settings, ...patch, volume: { ...this.settings.volume, ...(patch.volume ?? {}) } };
    saveSoundSettings(this.settings);
    this.applyGains(false);
    this.syncMusic();
    for (const fn of this.listeners) fn();
  }

  private applyGains(instant: boolean) {
    if (!this.ctx || !this.gains) return;
    const s = this.settings;
    const t = this.ctx.currentTime;
    const set = (g: GainNode, v: number) => (instant ? g.gain.setValueAtTime(v, t) : g.gain.setTargetAtTime(v, t, 0.25));
    set(this.gains.music, s.music ? LEVEL.music * s.volume.music * (this.live ? MUSIC_LIVE : 1) : 0);
    set(this.gains.game, s.game ? LEVEL.game * s.volume.game : 0);
    set(this.gains.click, s.click ? LEVEL.click * s.volume.click : 0);
  }

  // ---------------------------------------------------------------- Abspielen

  /** Einzelgeräusch; `gain` relativ (z. B. Jubel der Gästefans leiser) */
  play(sfx: Sfx, gain = 1) {
    const ctx = this.ctx, g = this.gains;
    if (!ctx || !g) return;
    const channel = sfx === 'click' ? 'click' : 'game';
    if (!this.settings[channel]) return;
    void this.buffer(SFX[sfx]).then((buf) => {
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const v = ctx.createGain();
      v.gain.value = gain;
      src.connect(v).connect(g[channel]);
      src.start();
    });
  }

  /** Live-Spiel an/aus: Musik absenken, Hallenrauschen starten/stoppen */
  setLive(on: boolean) {
    this.live = on;
    this.ambienceWanted = on;
    this.applyGains(false);
    if (on) this.startAmbience(); else this.stopAmbience();
  }

  /** Meisterfeier an/aus: eigenes Stück von vorn statt der Hintergrundmusik, danach zurück */
  setParty(on: boolean) {
    this.party = on && !!PARTY_MUSIC;
    if (this.partyEl) this.partyEl.currentTime = 0;
    this.syncMusic();
  }

  /** Lautstärke des Hallenrauschens nach Spiellage (0 = ruhig, 1 = höchster Druck); 0 bei Pause */
  setAmbience(level: number, paused = false) {
    this.ambienceLevel = level;
    const a = this.ambience;
    if (!a || !this.ctx) return;
    const v = paused ? 0.15 : AMBIENCE_MIN + (AMBIENCE_MAX - AMBIENCE_MIN) * Math.max(0, Math.min(1, level));
    a.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.8);
  }

  private startAmbience() {
    const ctx = this.ctx, g = this.gains;
    if (!ctx || !g || this.ambience) return;
    void this.buffer(AMBIENCE).then((buf) => {
      if (!buf || this.ambience || !this.ambienceWanted) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      // MP3 hat am Anfang und Ende etwas Füllung – die Schleife lässt sie aus
      src.loopStart = 0.06;
      src.loopEnd = Math.max(0.1, buf.duration - 0.06);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      src.connect(gain).connect(g.game);
      src.start(0, 0.06);
      this.ambience = { src, gain };
      this.setAmbience(this.ambienceLevel);
    });
  }

  private stopAmbience() {
    const a = this.ambience, ctx = this.ctx;
    if (!a || !ctx) return;
    this.ambience = null;
    a.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
    a.src.stop(ctx.currentTime + 2);
  }

  /** Musik starten oder anhalten, je nach Schalter */
  private syncMusic() {
    const ctx = this.ctx, g = this.gains;
    if (!ctx || !g || !MUSIC.length) return;
    if (this.settings.music && this.party) {
      this.musicEl?.pause();
      if (!this.partyEl) {
        const el = new Audio(BASE + PARTY_MUSIC!);
        el.loop = true;
        const gain = ctx.createGain();
        gain.gain.value = PARTY_GAIN;
        ctx.createMediaElementSource(el).connect(gain).connect(g.music);
        this.partyEl = el;
      }
      if (this.partyEl.paused) void this.partyEl.play().catch(() => undefined);
      return;
    }
    this.partyEl?.pause();
    if (!this.settings.music) { this.musicEl?.pause(); return; }
    if (!this.musicEl) {
      const el = new Audio();
      el.preload = 'auto';
      el.src = BASE + MUSIC[this.musicIdx];
      el.addEventListener('ended', () => {
        this.musicIdx = (this.musicIdx + 1) % MUSIC.length;
        el.src = BASE + MUSIC[this.musicIdx];
        void el.play().catch(() => undefined);
      });
      if (MUSIC.length === 1) el.loop = true;
      ctx.createMediaElementSource(el).connect(g.music);
      this.musicEl = el;
    }
    if (this.musicEl.paused) void this.musicEl.play().catch(() => undefined);
  }
}

export const sound = new SoundEngine();

/** Beim ersten Klick oder Tastendruck freischalten */
export function installSoundUnlock() {
  if (typeof window === 'undefined') return;
  const once = () => sound.unlock();
  window.addEventListener('pointerdown', once, { passive: true });
  window.addEventListener('keydown', once);
}
