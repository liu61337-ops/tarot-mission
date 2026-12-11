import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

/**
 * Short sound effects (synthesized in scripts/make-sounds.py). Mirrors lib/haptics:
 * every call is fire-and-forget and never throws. Plays even when the phone's silent switch is on
 * (use the in-app ♪ button to mute), and mixes with any music the user is playing.
 */
const SOURCES = {
  shuffle: require('@/assets/sounds/shuffle.wav'),
  pick: require('@/assets/sounds/pick.wav'),
  flip: require('@/assets/sounds/flip.wav'),
  chime: require('@/assets/sounds/chime.wav'),
  swap: require('@/assets/sounds/swap.wav'),
  stamp: require('@/assets/sounds/stamp.wav'),
  achievement: require('@/assets/sounds/achievement.wav'),
} as const;
type SoundName = keyof typeof SOURCES;

let enabled = true;
let ready = false;
const players: Partial<Record<SoundName, AudioPlayer>> = {};
const playedAchievements = new Set<string>();

function init() {
  if (ready) return;
  ready = true;
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

/** Load every sound up front so the first play isn't lost while a file is still loading. */
export function preloadSounds() {
  try {
    init();
    for (const name of Object.keys(SOURCES) as SoundName[]) {
      if (!players[name]) players[name] = createAudioPlayer(SOURCES[name]);
    }
  } catch {}
}

function play(name: SoundName, volume = 1) {
  if (!enabled) return;
  try {
    init();
    let p = players[name];
    if (!p) {
      p = createAudioPlayer(SOURCES[name]);
      players[name] = p;
    }
    p.volume = volume;
    // Restart from the beginning so quick repeats (shakes) each play.
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {}
}

// The shuffle rustle loops for as long as the phone keeps shaking, then fades out.
let loopStop: ReturnType<typeof setTimeout> | null = null;
let loopFade: ReturnType<typeof setInterval> | null = null;

function stopLoop() {
  const p = players.shuffle;
  if (!p) return;
  if (loopFade) clearInterval(loopFade);
  let v = p.volume;
  loopFade = setInterval(() => {
    v -= 0.15;
    try {
      if (v <= 0) {
        if (loopFade) clearInterval(loopFade);
        loopFade = null;
        p.pause();
        p.volume = 1;
      } else {
        p.volume = v;
      }
    } catch {}
  }, 25);
}

/** Keep the shuffle rustle going for at least `holdMs` more; each new shake extends it. */
function shaking(holdMs = 550) {
  if (!enabled) return;
  try {
    init();
    let p = players.shuffle;
    if (!p) {
      p = createAudioPlayer(SOURCES.shuffle);
      players.shuffle = p;
    }
    if (loopFade) {
      clearInterval(loopFade);
      loopFade = null;
    }
    p.loop = true;
    p.volume = 1;
    if (!p.playing) p.play();
    if (loopStop) clearTimeout(loopStop);
    loopStop = setTimeout(stopLoop, holdMs);
  } catch {}
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (!on) stopLoop();
}

export const sound = {
  /** Call on every shake: a shuffling rustle that keeps going while the shaking continues. */
  shaking,
  /** A card is chosen from the fan. */
  pick: () => play('pick'),
  /** Today's card flips face up: a snap, then a soft chime. */
  reveal: () => {
    play('flip');
    setTimeout(() => play('chime', 0.85), 220);
  },
  /** Swap to another mission. */
  swap: () => play('swap'),
  /** A mission is stamped. */
  stamp: () => {
    play('stamp');
    setTimeout(() => play('chime', 0.7), 180);
  },
  /** An achievement banner appears (once per achievement per app session). */
  achievement: (id: string) => {
    if (playedAchievements.has(id)) return;
    playedAchievements.add(id);
    play('achievement');
  },
};
