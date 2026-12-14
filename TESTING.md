# Tarot Mission — error, offline and permission states

How each failure is handled, and how to test it. In a development build, open **Today → "Dev: test error states"** to fake each failure with a switch (no need to turn off Wi-Fi or change phone settings). A red "Dev test mode" banner on Today shows which switches are on; tap **Turn all off** when done. The panel and banner never appear in a production build.

| # | State | How to trigger | Expected result | Browser test (Dec 7, 2026) |
|---|---|---|---|---|
| 1 | Offline, first launch (no saved deck) | Panel: **Delete saved deck**, turn on **Offline**, restart | Today and Deck show "You're offline" with an explanation and **Try again** | Pass |
| 2 | Offline with a saved deck | Load the deck once, then turn on **Offline**, restart | Banner "Offline: using the saved deck"; drawing still works; card art that can't load shows the card's name instead of a blank face | Pass |
| 3 | Back online | Turn **Offline** off, then **Reload deck now** (on a phone, reconnecting Wi-Fi reloads it automatically) | Deck status goes from error to ready, and the deck is saved again | Pass (manual reload); automatic reload needs a real phone |
| 4 | Tarot API error (HTTP 500) | **Tarot API error** + no saved deck | "Couldn't load the deck — The tarot server had a problem…" (no raw HTTP codes) | Pass |
| 4b | Tarot API error with a saved deck | **Tarot API error**, then **Reload deck now** | Banner "Can't reach the tarot server right now: using the saved deck." (not "Offline"); drawing still works | Pass (Dec 13) |
| 4c | Loading, error, then recovery (one tap, for the demo video) | **Play loading → error → recovery**, then **Try again** on the Deck | "Loading 78 cards…", then "Couldn't load the deck", then the full deck | Pass (Dec 13) |
| 5 | Slow network / timeout | **Slow network** + no saved deck | "Loading 78 cards…", then after 10 s "This is taking too long" with **Try again** (it never spins forever) | Pass |
| 6 | Location denied (Mission mode) | **Location denied**, or deny the system prompt | Mission still appears, using an any-weather version, with "Location is off, so this mission works in any weather." | Pass |
| 7 | Weather unavailable | Offline while drawing in Mission mode, or no GPS fix in 8 s | Any-weather mission with "Couldn't get the weather…" (it never hangs on "Reading the sky…") | Covered by code; test on a phone |
| 8 | Camera denied | **Camera denied**, or deny the system prompt, then Complete → **Take photo** | "Camera access is off…" + **Open Settings**; **Choose photo** and note-only saving still work | Pass |
| 9 | Empty states | New install, or a filter with no matches | Collection: "Your collection is empty" + Go to Today; filters: "Nothing matches" | Pass (earlier) |
| 10 | Language | Switch to 中文 and repeat any test above | Every message above appears in Traditional Chinese | Pass |

Tested in the Expo web build at phone size (375×812). Shake, the real camera and GPS can only be checked on a phone in Expo Go.

## Responsive web layout

Run `npx expo start --web` and resize the browser window. Checked in the browser on Dec 13:

| Size | Navigation | Today | Collection | Deck |
| --- | --- | --- | --- | --- |
| Phone, 375 px | Tabs at the bottom | Card above the mission | 2 columns, calendar full width | 4 columns |
| Tablet, 768 px | Tabs at the bottom | Larger cards on the wheel | 3 columns | 6 columns |
| Desktop, 1280 px | Tabs down the left side | Wheel reaches both edges; card beside the mission | 4 columns, calendar beside the stats | 8 columns |

Detail pages stay in a centred column (640 px at most) so lines don't get too long to read.
