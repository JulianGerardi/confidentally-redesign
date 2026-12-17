# Hero dashboard states (for the "how it works" demo)

Captured 2026-12-15 from the real platform (http://localhost:5182/, dashboard, mock data) with Playwright headless.
Same pipeline as `../hero-dashboard.jpg`: viewport **1440x900 CSS @ deviceScaleFactor 2** (2880x1800), amber signature banner and the floating right-edge tab hidden, then resized (Lanczos) to **2304x1440** = **1.6 image px per CSS px**. `01-baseline.jpg` matches `hero-dashboard.jpg` (mean abs diff 0.56/255, no pixel over 40), so every frame and crop below drops straight onto the hero image.
The page was reloaded before each sequence (check-in, then room dropdown), so all baselines are identical.

Crop sizes can be 1 px larger than the box because edges are rounded.

All boxes are `x, y, w, h` in **image px of the 2304x1440 frame** (CSS value x 1.6, rounded).

## Full frames (2304x1440 JPG, q90)

| File | State |
|---|---|
| 01-baseline.jpg | Untouched dashboard (= hero). To check in · 80, Waiting room · 40, Checked in · 14, KPI Waiting room 40. |
| 02-checkin-hover.jpg | Pointer on Elias Calvo's "Check in": button gets its hover ring (a light green outline about 4 CSS px around it) and the card gets its subtle hover background. |
| (no press frame) | The app has no distinct `:active` style: mouse-down looked pixel-identical to hover, so it was dropped. Use a small scale(0.97) on the button crop for the press. |
| 04-checkin-just-released.jpg | 120 ms after the click: Elias already gone from To check in, list shifted up, success toast entering. |
| 05-after-checkin-toast.jpg | ~1 s after: toast "Elias Calvo checked in." bottom left, counts updated. |
| 06-after-checkin.jpg | Toast gone (the clean "after"). To check in · 79 (Sofia Clark first), Waiting room · 41, Checked in · 15, KPI 41. Elias isn't visible because he's added at the end of the Checked in group (index 14 of 41). |
| 07-waiting-scrolled-to-elias.jpg | Same state, only the Waiting room list scrolled internally (window not scrolled) so Elias is at the top: chip **"Waiting · 0 min"**, CC/TR pills, "On hold · 13" group below. |
| 08-op1-hover.jpg | Pointer over Operatory 1 card (hover background/border change), not expanded. |
| 09-op1-expanding-150ms.jpg | 150 ms after clicking Operatory 1: already practically expanded (the app opens it without any real animation, so build the expansion motion yourself). |
| 10-op1-expanded.jpg | Operatory 1 expanded: header turns light blue, chevron up, day timeline (08:00 Mara Otero Check-up Complete, 09:00 Nadia Vidal, 10:00 Mark Ferrer, 10:15 Emma Turner In progress, 11:15 Mara Ortiz Upcoming…). The other room cards are pushed below the visible list area. |

## Element boxes (image px, 2304x1440)

### Check-in sequence
| Element | Frame | x | y | w | h |
|---|---|---|---|---|---|
| "Check in" button (Elias Calvo, first card) | 01 | 627 | 504 | 144 | 45 |
| same button incl. hover ring (+4 CSS px each side) | 02 | 620 | 498 | 157 | 57 |
| Patient card, Elias Calvo (To check in, first) | 01 | 157 | 442 | 630 | 118 |
| Card pitch in To check in (card 74 + gap 16 CSS) | – | – | 144 | – | – |
| To check in panel (white section) | all | 131 | 333 | 682 | 1050 |
| To check in list viewport (scroll clip) | all | 150 | 435 | 643 | 928 |
| Count "80" → "79" (To check in header) | 01 / 06 | 324 | 359 | 31 | 30 |
| Waiting room panel | all | 838 | 333 | 682 | 1050 |
| Waiting room list viewport (scroll clip) | all | 858 | 410 | 643 | 954 |
| "CHECKED IN · 14" → "· 15" number | 01 / 06 | 986 | 419 | 22 | 19 |
| **Waiting room first slot** (Julian Viola, below the "Checked in" label) | 01 | 864 | 454 | 630 | 118 |
| Elias Calvo card in Waiting room (at list top, label scrolled away) | 07 | 864 | 410 | 630 | 118 |
| Count "40" → "41" (Waiting room header) | 01 / 06 | 1053 | 359 | 31 | 30 |
| KPI "Waiting room 40" → "41" number | 01 / 06 | 1708 | 246 | 35 | 27 |
| Toast "Elias Calvo checked in." (approx.) | 05 | 38 | 1328 | 570 | 72 |

To place Elias in the first waiting slot without the scroll: put `crop-elias-waiting-card.png` at **864, 454** (the first-slot box of frame 01) and push the original cards down 144 px.

### Room dropdown sequence
| Element | Frame | x | y | w | h |
|---|---|---|---|---|---|
| Rooms panel | all | 1546 | 333 | 682 | 1050 |
| Rooms list viewport (scroll clip) | all | 1565 | 435 | 643 | 928 |
| Emergency card | 01 | 1571 | 442 | 630 | 71 (approx.) |
| **Operatory 1 card, collapsed** | 01 / 08 | 1571 | 530 | 630 | 136 |
| Operatory 1 header button (click target) | 01 | 1573 | 531 | 627 | 133 |
| Operatory 1 chevron (approx.) | 01 | 2150 | 550 | 29 | 29 |
| **Operatory 1 card, expanded**: full height 2288 px, visible part clipped by the list | 10 | 1571 | 530 | 630 | 833 (to y 1363) |
| Count "11" (Rooms header) | all | 1685 | 359 | 31 | 30 |

## Crops (PNG, cut from the 2304 frames at the boxes above)

| File | Size | From |
|---|---|---|
| crop-checkin-btn-rest.png | 144x45 | 01, button |
| crop-checkin-btn-rest-pad4.png | 157x57 | 01, button + 4 CSS px |
| crop-checkin-btn-hover.png | 157x57 | 02, button with hover ring |
| crop-patient-card-elias-rest.png / -hover.png | 630x118 | 01 / 02 |
| crop-elias-waiting-card.png | 630x118 | 07, Elias in Waiting room, "Waiting · 0 min" |
| crop-waiting-first-card-baseline.png | 630x119 | 01, Julian Viola |
| crop-tocheckin-list-baseline.png / -after.png | 644x928 | 01 / 06, list viewport (after = shifted up one card) |
| crop-waiting-list-baseline.png | 643x953 | 01 |
| crop-op1-card-collapsed.png / -hover.png | 631x136 | 01 / 08 |
| crop-rooms-list-baseline.png / -op1-expanded.png | 643x928 | 01 / 10, whole list viewport |
| crop-op1-card-expanded-visible.png | 631x833 | 10 |

Raw 2880x1800 PNGs and capture scripts: /private/tmp/claude-501/s/660460610533/scratchpad/wf4/hs/ (raw/, cap2.mjs, cap3.mjs).
