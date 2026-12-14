# Tarot Mission — Accessibility checklist

Checked against the five standards in the DMD 3440 final project brief.

| # | Standard | Status | How it was checked | Revisions made |
|---|---|---|---|---|
| 1 | Text contrast ≥ 4.5:1 for normal text | **Pass** | Calculated the WCAG contrast ratio for every text / background color pair in `src/constants/theme.ts` (table below). | None needed for text. The only colors under 4.5:1 (`goldSoft`, 3.8–4.3) are used on decorative symbols, which are now hidden from screen readers. |
| 2 | Touch targets ≈ 44 pt / 48 dp | **Pass** | Measured every button, link, switch and tab on Today, Collection and Deck at phone size (375×812): **0** under 44 pt. | Filter / mode chips 34 → 44 pt; ♪ and 中文 header buttons now have a 44 pt touch area around the smaller pill; calendar days and month arrows 34–36 → 44 pt; "Read full meaning", "Pick one for me" and dev links given a 44 pt touch area. |
| 3 | Labels, roles and hints on interactive elements and meaningful images | **Pass** | Audited every `Pressable` in `src/` for `accessibilityRole` / `accessibilityLabel` / `accessibilityHint`, and read the web accessibility tree. | Added roles to 6 controls that had none (entry tiles, stamped-mission row, Pick one for me, Read full meaning, past-draw rows, dev links). Added hints in English and Traditional Chinese (`t.a11y` in `src/i18n/strings.ts`). Labeled the tab bar. Chips report `selected`; buttons report `disabled`; the sound button is a `switch` with `checked`. Card images are labeled with the card name ("The Star, reversed"); the face-down card reads "Face-down tarot card". Decorative glyphs (✦ ☾ ☁︎) are hidden. When a card flips, VoiceOver announces "Today's card: …". |
| 4 | Screen reader pass (VoiceOver / TalkBack) on the main flow, issues documented | **Pass** | VoiceOver on iPhone (Expo Go), Dec 10, 2026, main flow below; checked again on Dec 14 with the 78-card wheel. | No new issues found. The fixes from items 2 and 3 were made before this pass. |
| 5 | Readable type that respects system font scaling | **Pass** | No `allowFontScaling={false}` anywhere. Text containers use `minHeight`, not fixed heights, so they grow. | Only text inside fixed-size artwork (numerals on card faces, calendar day numbers, achievement badges, tab icons) is capped with `maxFontSizeMultiplier` (1.0–1.4) so it can't spill out of its shape. |

### Contrast ratios

| Text color | Background | Ratio |
|---|---|---|
| text `#F3ECDD` | background `#0E0B1F` | 16.4 |
| text | surface `#1A1533` | 14.9 |
| muted `#A59DBF` | background | 7.5 |
| muted | surface | 6.8 |
| muted | surface-high `#262046` | 5.9 |
| gold `#D9B45A` | background | 9.8 |
| gold | surface | 8.9 |
| background (button text) | gold | 9.8 |
| danger `#E58A8A` | background | 7.7 |
| success `#8FD1A8` | surface | 9.9 |
| card ink `#2A2140` | card cream `#F3ECDD` | 12.8 |

## 4. VoiceOver pass (iPhone)

**Tested Dec 10, 2026 on iPhone in Expo Go. Result: the whole main flow works with VoiceOver; no issues found.** The card fan was later replaced by the 78-card wheel, so choosing a card was tested again on Dec 14, 2026: no issues found.

Turn on: **Settings → Accessibility → VoiceOver** (or triple-click the side button if Accessibility Shortcut is set). Swipe right to move to the next item, double-tap to activate. Test once in English and once in 中文.

| Step | Expected | Result | Issue / fix |
|---|---|---|---|
| Open Today | Hears "Today", the ♪ switch, the language button, "Mission, selected", "Draw only" | Pass | — |
| Swipe to the card wheel | "Deck of 78 face-down cards. Card [number] is in the middle." Swipe up or down to change the card | Pass (Dec 14) | — |
| Double-tap the wheel | After the flip, hears "Today's card: [name]" | Pass | — |
| Swipe to the card | Card name (and "reversed" if reversed) | Pass | — |
| Swipe to the mission | Mission text, then "Complete, button. Add a photo or a note…", "Swap, button…" | Pass | — |
| Double-tap Complete | Complete Mission screen; "Take photo", "Choose photo", "Note" text field | Pass | — |
| Type a note, double-tap Stamp | Back on Today; "Mission stamped" row | Pass | — |
| Tab bar → Collection | "Collection, tab"; streak stats; calendar days read as dates ("Dec 10, 2026, Stamped") | Pass | — |
| Double-tap an entry tile | Entry detail; photo labeled "Mission photo" | Pass | — |
| Tab bar → Deck | Cards read as "[name], drawn" / "not drawn yet" | Pass | — |
| Deny camera (Settings → Expo Go → Camera off), tap Take photo | The warning text and "Open Settings" are read | Pass | — |

Android (TalkBack) uses the same labels; test if you have an Android device.

## 5. Large text check (phone)

**Tested Dec 14, 2026 on iPhone. Result: no issues found.**

**Settings → Accessibility → Display & Text Size → Larger Text**, drag to the largest size, then open each tab and the Complete Mission screen. Check that no text is cut off or overlapping.

| Screen | Result | Issue / fix |
|---|---|---|
| Today (wheel and revealed card) | Pass | — |
| Complete Mission | Pass | — |
| Collection (stats, calendar, tiles) | Pass | — |
| Deck / Card detail | Pass | — |
| Achievements | Pass | — |
