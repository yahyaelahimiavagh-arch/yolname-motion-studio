# Creative direction 2 and asset coverage

Requested by the owner on 25 December 2026 after the first draft. The owner approved the 20-second test and its opening line the same day. The 120-second film is built in this direction and awaits review.

## Idea: the light on the path

Dawn light comes through an emerald lattice. We travel through its eight-pointed star into the app, spend a day with it, and return through the same star. The app icon now stands in the light.

| | |
| --- | --- |
| Colour | Deep emerald, ivory, black, gold. Gold is always a material or a light, not a flat fill |
| Type | Marcellus for titles, Roboto (the app's typeface) for supporting lines |
| World | One 3D stage: phone, lattice, brass compass ring, prayer beads, ivory ground |
| Light | Real reflections, soft shadows, depth of field and motion blur from 64 sub-frames per frame |
| Interface | Screens and cards are the owner's captures, never redrawn. Movements follow the recording: the ring turns by the angle the app reports, the beads follow the real taps |
| Quran | Phone faces the viewer, no reflections, no effects, nothing in front of the page. The music is lower and softer there, without sound effects |
| Sound | A licensed track chosen by the owner (see `assets/audio/LICENSES.md`), trimmed to 120 seconds, with our own synthesised effects tuned to it by `scripts/sound.mjs`. It plays without a break. No recitation |

## The film (3,600 frames)

Order, length, transitions and words are in `src/config/launch.ts`. Dark emerald and ivory scenes alternate.

| Shot | What moves | Feature |
| --- | --- | --- |
| opening | Dawn behind the lattice, flight through the star | - |
| hero, tabs | Phone wakes; a colonnade of five phones turns tab by tab | F01 |
| quran, recite, tajweed | Still pages; the recording marks verse after verse; stained glass behind the tajweed page | F02, F03 |
| meal, tefsir, search | The translation steps out as a card; one word in raking light; a lens finds "Âyet içinde ara" | F04, F05, F06 |
| prayer, reminders, qibla | Five times rise from the screen; five bells; the compass ring | F07, F08, F11 |
| tracking, kaza | Five stars receive their marks; a wall of stars lights one by one | F09, F10 |
| dhikr, library, history | 33 beads for 33 taps; list entries come forward; a spiral of days | F12, F13, F14 |
| esma, dua, hatim | 99 lights follow the real count; list and reader; thirty blank leaves turn | F15, F16, F17 |
| journey, checklist, tawaf, tours | A road of light; eight ticks; seven rings follow the real counter; programme cards | F18-F21 |
| widgets, languages, theme | Three names on stone; five words in depth; the room turns from day to night | F22-F24 |
| ending | Back through the star, icon and name | - |

Transitions: cut in light, khatam star, slanted daylight, and a breath through plain colour. Two screens are never laid over each other, so nothing covers a sacred page.

Bells, stars, rings, book and road are illustrations. They are not presented as app screens. Cards that read "0 / 5" or "0 / 8" leave before the first mark lands.

## The approved test (600 frames)

| Frames | Shot | Camera | Feature |
| --- | --- | --- | --- |
| 0-104 | Dawn behind the lattice, through the star | Glide, then flight | - |
| 105-179 | Phone turns out of the dark and wakes | Macro to hero | F01 |
| 180-269 | Sun crosses, the five times rise from the screen | High orbit | F07 |
| 270-344 | Ring turns until the Qibla is found | Low skim to overhead | F11 |
| 345-419 | 33 beads, 33 taps | Orbit and pull back | F12 |
| 420-494 | The Mushaf page | Nearly still | F02 |
| 495-599 | Back through the star, icon and name | Pull back | - |

The opening line "Her yolculuk bir niyetle başlar." is new and approved by the owner. All other words are approved captions.

## What the 30 screenshots and the recording cover

P = screenshot number, V = recording.

| Group | Sources | Features |
| --- | --- | --- |
| Home and tours | P6 (dark, full length), P29, P30, V | F01, F21 |
| Quran | P1, P2 (dark), P15 (meâl), P16, P17, V (verse highlight, sûre search) | F02, F03, F04 |
| Prayer | P3 (dark, full length), P18, P19, P20, V | F07 |
| Qibla | P4 (dark), P21, P22, V (search to found) | F11 |
| Dhikr and Esmâ | P23, P24, P25, P26, V (0 to 33, 99 names) | F12, F13, F15 |
| Books, duas, hatim | P5 (dark), P9, P10, P11, P12, P13, P14, P27, P28, V | F16, F17 |
| Umrah and hajj | P27, P28, V (guide, tawaf and sa'y counters) | F20 |
| Theme | P1-P6, V (switching) | F24 |
| Not for the film | P7, P8 (marked "Araştırma taslağı"); P22 and P30 show a home district | - |

### No screen of their own

| Feature | What exists | Plan |
| --- | --- | --- |
| F08 Reminders | Entry card (P18, P19) | Card and light, no text-only scene |
| F10 Kaza | Entry card (P18) | Combined with prayer tracking |
| F14 Dhikr history | Entry card (P25) | Folded into the bead scene |
| F19 Checklist | Entry card, 0/8 (P6, P29) | Card and physical ticks |
| F06 Search inside verses | Entry link (P17) | Folded into the Quran scene |
| F18 Yolculuğum | Button (P6, P30) | 3D route |
| F09 Prayer tracking | Entry card, 0/5 (P6, P30) | Five physical markers |
| F05 Tafsir, F22 Widgets, F23 Languages | Nothing (F23: one settings row in V) | Short designed moments with the approved words only, no invented screen |

Only F05, F22 and F23 cannot be covered by the existing material. The owner decides later whether to supply a screen or drop the shot.
