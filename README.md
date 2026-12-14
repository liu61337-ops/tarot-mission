# Tarot Mission (prototype)

DMD 3440 final project. Shake to draw a daily tarot card, get a small weather-aware mission, then stamp it with a photo and a note.

## Open it on a phone

1. Install **Expo Go** (it must support SDK 58).
2. Scan this code with the iPhone camera, or with the scanner inside Expo Go on Android:

<img src="docs/expo-go-qr.png" width="220" alt="QR code that opens Tarot Mission in Expo Go">

Or open this link on the phone:

```
exp://u.expo.dev/1fb00b94-1d5a-4328-a15d-2c7aaef25a7b?channel-name=production&runtime-version=exposdk:58.0.0
```

In Expo Go, turn off **Shake to show developer menu**, otherwise shaking may open the menu instead of shuffling.

To publish a new version to the same link: `npx eas-cli@latest update --channel production --environment production --message "What changed"`

## Try it in a browser

https://tarot-mission.expo.app works on phones and computers with nothing to install. The browser version has no shake to shuffle (use the Shuffle button) and no in-app camera (choose a photo instead). Draws, notes and photos are saved in that browser only.

<img src="docs/web-qr.png" width="220" alt="QR code that opens the web version of Tarot Mission">

To publish a new web version: `npx expo export -p web && npx eas-cli@latest deploy --prod --environment production`

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go. In Expo Go, turn off **Shake to show developer menu**, otherwise shaking opens the dev menu instead of drawing.

## What's in it

| Screen | File |
| --- | --- |
| Today (shake/draw, flip, mission, swap) | `src/app/(tabs)/index.tsx` |
| Collection (filters by suit/month) | `src/app/(tabs)/collection.tsx` |
| Deck (78 cards, drawn ones light up) | `src/app/(tabs)/deck.tsx` |
| Complete Mission (modal: photo + note) | `src/app/complete.tsx` |
| Card Detail / Entry Detail | `src/app/card/[id].tsx`, `src/app/entry/[id].tsx` |

- **APIs:** [tarotapi.dev](https://github.com/ekelen/tarot-api) for the cards and meanings (cached for offline use), and [Open-Meteo](https://open-meteo.com) for the weather. See `src/lib/`.
- **Device features:** `expo-sensors` (shake), `expo-image-picker` (photo), `expo-location` (weather; only asked for in Mission mode).
- **Saved data:** A Context in `src/context/app-store.tsx` holds today's draw, the collection, and the chosen mode in AsyncStorage. Photos are copied into the app's document folder (`src/lib/photos.ts`).
- **Missions:** Hand-written for the 22 Major Arcana, each with outdoor, indoor, night, and any-weather versions. Minor Arcana use a mission based on their suit. See `src/constants/missions.ts`.
- **Card art:** Pamela Colman Smith's 1909 Rider-Waite-Smith scans (public domain), loaded from Wikimedia Commons.
- **Card back:** original design for this app (moon phases around a star), drawn with AI-assisted code in `scripts/make-card-back.py`.
- **Dev tool:** "Dev: reset today" on the Today screen clears today's draw so you can demo the draw again.

## Note on iCloud

This folder sits on an iCloud-synced Desktop. `node_modules` is marked with `com.apple.fileprovider.ignore#P` so iCloud doesn't offload its files. If you reinstall and see strange "invalid package" errors, run:

```bash
xattr -w 'com.apple.fileprovider.ignore#P' 1 node_modules
```

## Sound effects

Files live in `assets/sounds/` (one per moment: shuffle, pick, flip, chime).

- **pick**: "Taking Playing Card 2" by oxidvideos (Pixabay, Pixabay Content License).
- **shuffle**: recorded for this app by its author on a phone (real cards being shuffled), cleaned up with `python3 scripts/clean-recording.py <recording>` (EQ, volume leveling, seamless loop). It loops while the phone is shaking.
- **chime**: "New Notification 014" by Universfield (Pixabay, Pixabay Content License).
- **flip**: synthesized for this app with `scripts/make-sounds.py`.

To swap in a downloaded sound: `python3 scripts/prepare-sound.py <file> <slot>`. It converts the file to mono WAV, trims silence, adds a short fade and normalizes the volume.
