import { createAudioPlayer, setAudioModeAsync, setIsAudioActiveAsync, type AudioPlayer } from 'expo-audio';
import { AppState } from 'react-native';

/**
 * Short sound effects (sources are listed in README.md). Mirrors lib/haptics:
 * every call is fire-and-forget and never throws. Plays even when the phone's silent switch is on
 * (use the in-app ♪ button to mute), and mixes with any music the user is playing.
 */
const SOURCES = {
  shuffle: require('@/assets/sounds/shuffle.wav'),
  pick: require('@/assets/sounds/pick.wav'),
  flip: require('@/assets/sounds/flip.wav'),
  chime: require('@/assets/sounds/chime.wav'),
} as const;
type SoundName = keyof typeof SOURCES;

let enabled = true;
let ready = false;
const players: Partial<Record<SoundName, AudioPlayer>> = {};

function init() {
  if (ready) return;
  ready = true;
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
  // A phone call or the camera can switch our audio off: switch it back on when the app returns.
  AppState.addEventListener('change', (state) => {
    if (state === 'active') setIsAudioActiveAsync(true).catch(() => {});
  });
}

function getPlayer(name: SoundName): AudioPlayer {
  let p = players[name];
  if (!p) {
    // keepAudioSessionActive: by default the phone's audio is switched off 0.1 s after a sound ends,
    // which could swallow the next one (the chime starts right after the short flip sound).
    p = createAudioPlayer(SOURCES[name], { keepAudioSessionActive: true });
    players[name] = p;
    if (name !== 'shuffle') {
      // Rewind as soon as a sound ends, so the next play can start instantly.
      p.addListener('playbackStatusUpdate', (s) => {
        if (s.didJustFinish) p?.seekTo(0).catch(() => {});
      });
    }
  }
  return p;
}

/** Load every sound up front so the first play isn't lost while a file is still loading. */
export function preloadSounds() {
  try {
    init();
    for (const name of Object.keys(SOURCES) as SoundName[]) getPlayer(name);
  } catch {}
}

async function play(name: SoundName, volume = 1) {
  if (!enabled) return;
  try {
    init();
    const p = getPlayer(name);
    p.volume = volume;
    // Rewinding takes a moment. Playing before it finishes would start at the very end: silence.
    if (p.currentTime > 0.01) await p.seekTo(0).catch(() => {});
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
    const p = getPlayer('shuffle');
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
};
