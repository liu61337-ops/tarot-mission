# Tarot Mission

A daily tarot app for college students. Draw one card a day, get a small real-life mission based on that card and today's weather, then stamp it with a photo and a note.

DMD 3440 final project, Fall 2026. Built with React Native and Expo (SDK 58).

## Open the app

### In Expo Go (full version)

1. Install **Expo Go** (it must support SDK 58).
2. Scan this code with the iPhone camera, or with the scanner inside Expo Go on Android:

<img src="docs/expo-go-qr.png" width="220" alt="QR code that opens Tarot Mission in Expo Go">

Or open this link on the phone:

```
exp://u.expo.dev/1fb00b94-1d5a-4328-a15d-2c7aaef25a7b?channel-name=production&runtime-version=exposdk:58.0.0
```

In Expo Go, turn off **Shake to show developer menu**, otherwise shaking may open the menu instead of shuffling.

### In a browser (nothing to install)

https://tarot-mission.expo.app

<img src="docs/web-qr.png" width="220" alt="QR code that opens the web version of Tarot Mission">

The browser version has no shake to shuffle (use the Shuffle button) and no in-app camera (choose a photo instead). Draws, notes and photos are saved in that browser only.

## Set up and run the code

You need [Node.js](https://nodejs.org) (a current LTS version) and Expo Go on a phone.

```bash
git clone https://github.com/liu61337-ops/tarot-mission.git
cd tarot-mission
npm install
npx expo start
```

Scan the QR code in the terminal with a phone on the same Wi-Fi. If it can't connect, use `npx expo start --tunnel`. Press `w` to open the web version.

**API keys:** none are needed. Both APIs are free and open, so there is no `.env` file to create. `.env.example` explains where a key would go.

**Checks:** `npx tsc --noEmit` (types) and `npx expo lint` (lint).

**Testing errors:** in development, open **Dev: test error states** at the bottom of Today to simulate being offline, a server error, a slow network, or a denied permission. See [TESTING.md](TESTING.md).

## Screens

| Screen | What it does | File |
| --- | --- | --- |
| Today | Shuffle (shake or button), pick from 78 cards, read the meaning, get or swap the mission | `src/app/(tabs)/index.tsx` |
| Collection | Past draws, streaks, month calendar, filters by suit and month | `src/app/(tabs)/collection.tsx` |
| Deck | All 78 cards; the ones you have drawn light up | `src/app/(tabs)/deck.tsx` |
| Complete Mission | Add a photo and a note to stamp the card; unfinished work is kept as a draft | `src/app/complete.tsx` |
| Entry | One day's draw: edit, delete, or open the card | `src/app/entry/[id].tsx` |
| Card | Full upright and reversed meanings, and your past draws of that card | `src/app/card/[id].tsx` |
| Achievements | Ten achievements with progress | `src/app/achievements.tsx` |

## How it works

- **Navigation:** Expo Router, with three tabs and a stack for the detail screens. On wide screens the tabs move to the left side.
- **State:** one React Context, `src/context/app-store.tsx`, holds the entries, the deck, and the settings.
- **Saved data:** entries, drafts and settings are stored on the device with AsyncStorage and survive an app restart. Photos are copied into the app's own folder (`src/lib/photos.ts`). There are no accounts and no server.
- **APIs:** tarotapi.dev for the cards and Open-Meteo for the weather. Requests have a timeout and readable errors (`src/lib/net.ts`). The last downloaded deck is kept so the app still works offline.
- **Device features:** motion sensor (shake to shuffle), camera and photo library (mission photo), and location (weather, only asked for in Mission mode). The app still works if camera or location access is denied.
- **Missions:** every card has outdoor, indoor, night and any-weather missions, plus one for when it is drawn reversed (`src/constants/missions.ts`).
- **Languages:** English and Traditional Chinese (`src/i18n/`).
- **Accessibility:** checklist, contrast ratios and the VoiceOver pass are in [ACCESSIBILITY.md](ACCESSIBILITY.md).

## Attributions

### APIs and data

| Source | Used for | Terms |
| --- | --- | --- |
| [tarotapi.dev](https://github.com/ekelen/tarot-api) by ekelen | Card names, meanings and descriptions | Free public API; its repository lists no license. The text comes from A. E. Waite, *The Pictorial Key to the Tarot* (1910), public domain |
| [Open-Meteo](https://open-meteo.com) | Current weather | Weather data by Open-Meteo.com, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); free for non-commercial use |

### Images

| Asset | Source |
| --- | --- |
| Card faces | Rider-Waite-Smith deck illustrated by Pamela Colman Smith (1909), public domain, loaded from [Wikimedia Commons](https://commons.wikimedia.org) |
| Card back | Original design for this app, drawn with AI-assisted code (`scripts/make-card-back.py`) |
| App icon and splash image | Original design based on the card back, drawn with AI-assisted code (`scripts/make-icons.swift`) |

### Sounds

| Sound | Source |
| --- | --- |
| Shuffle | Real cards, recorded for this app by its author and cleaned up with `scripts/clean-recording.py` |
| Pick | "Taking Playing Card 2" by oxidvideos, [Pixabay Content License](https://pixabay.com/service/license-summary/) |
| Chime | "New Notification 014" by Universfield, [Pixabay Content License](https://pixabay.com/service/license-summary/) |
| Flip | Synthesized for this app with `scripts/make-sounds.py` |

### Libraries

All are MIT licensed except TypeScript (Apache 2.0). Exact versions are in `package.json`.

| Library | Used for |
| --- | --- |
| [React](https://react.dev), [React Native](https://reactnative.dev) | App framework |
| [react-native-web](https://github.com/necolas/react-native-web), react-dom | Web version |
| [Expo](https://expo.dev) and [Expo Router](https://docs.expo.dev/router/introduction/) | Tooling and navigation |
| [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/), react-native-worklets | Card wheel, shuffle and flip animations |
| [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) | Swiping and tapping the wheel |
| react-native-screens, react-native-safe-area-context | Needed by Expo Router |
| [AsyncStorage](https://github.com/react-native-async-storage/async-storage) | Saving data on the device |
| [NetInfo](https://github.com/react-native-netinfo/react-native-netinfo) | Detecting when the phone is offline |
| expo-sensors, expo-image-picker, expo-location | Shake, camera and photos, location |
| expo-image, expo-audio, expo-haptics, expo-file-system | Card art, sounds, vibration, photo files |
| expo-updates | Publishing the Expo Go link |
| TypeScript, ESLint, eslint-config-expo | Development checks |

The project started from the Expo app template (MIT, see [LICENSE](LICENSE)), which also installs a few packages the app doesn't use directly.

## AI assistance

The author designed and directed this app, and used **Claude Code** (Anthropic), an AI coding assistant, to build it.

**What AI did**
- Wrote most of the code from the author's prompts, and fixed bugs the author reported.
- Drafted the missions, the Traditional Chinese text, and this documentation.
- Wrote the scripts that draw the card back and process the sounds.
- Ran type checks, lint, and tests in a browser.

**What the author did**
- Chose the idea, the target users and the features, and directed the design through many rounds of feedback. Examples: replacing the first card fan with a 78-card wheel, having shake only shuffle so the card is still picked by hand, and keeping the glowing middle card tucked in the deck.
- Recorded the shuffle sound and chose the other sounds.
- Tested on an iPhone, including a VoiceOver pass, and reported problems. Examples: sounds that sometimes didn't play, a glow that looked cut off, and a server error that was wrongly shown as "Offline".

Prompts, checks and decisions are recorded in the AI Development Journal, submitted separately.

## Publishing a new version

```bash
npx eas-cli@latest update --channel production --environment production --message "What changed"
```

```bash
npx expo export -p web && npx eas-cli@latest deploy --prod --environment production
```

The first command updates the Expo Go link, the second updates the website. Both addresses stay the same.
