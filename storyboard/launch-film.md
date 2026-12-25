# Launch film – storyboard (P02)

<!-- Generated from scenes.json by build.mjs. Edit scenes.json, not this file. -->

**Status:** approved and locked by the owner on 25 December 2026. Changes need the owner's agreement. No implementation has started.
**Timing:** 3600 frames at 30 fps, exactly 120 seconds. Frame ranges are inclusive.
**Language:** Turkish, confirmed by the owner. The captions below are approved.
**Features:** all of F01–F24, from the [locked inventory](../docs/P01-feature-inventory.md).
**Preview:** open [preview.html](preview.html) in any browser.

> **Draft 1 note:** timing and captions below are used unchanged. At the owner's request, the first full draft uses the existing captures and typographic shots instead of waiting for retakes, and adds night scenes and richer camera moves. Where the action notes below differ, the code in `src/scenes/` is current.

## Capture status

- **Verified, retake needed:** the feature was seen in the 25 December captures; a clean capture is still required.
- **PENDING capture:** never seen in a capture. The shot stays empty until a real capture proves it. If the feature does not work as described, the shot is removed and its frames go to its neighbour.

Pending: F05 (1180–1279); F06 (1280–1379); F08 (1530–1649); F09 (1800–1949); F10 (1950–2099); F14 (2290–2359); F18 (2760–2859); F19 (2860–2939); F22 (3120–3239); F23 (3240–3344).

## Art direction

- **Light:** white to `#F7F8F9` background, soft shadow under the phone, one warm gold light from the upper left. The film turns dark once, for the theme shot, and closes on that dark background.
- **Colour:** titles `#171A1C` on light, `#FAF7EF` on dark. Gold `#C7932D` is for lines and accents, not small text.
- **Type:** Roboto, matching the app. Title bold, supporting line regular; at most two lines on screen, plus the prayer-time note.
- **Phone:** one neutral dark frame throughout. Tilt never exceeds 6°, and is 0° whenever Quran, dua or Esmâ text is shown.
- **Motion:** one ease-out curve. Titles enter over 12 frames and leave over 8. No glitter, particles or invented religious imagery.
- **Transitions:** happen inside the last 12 frames of a scene, so scenes never overlap and the total stays exact.

## Layouts

| | Landscape 1920×1080 | Portrait 1080×1920 |
| --- | --- | --- |
| Phone | 920 px high, right of centre, alternating sides by scene | 1340 px high, centred, lower part of the frame |
| Text | Opposite the phone, title 84 px, line 40 px | Above the phone, title 76 px, line 38 px |
| Safe margin | 96 px on every side | 72 px at the sides, 160 px top, 220 px bottom |

Each layout is composed separately; portrait is not a crop of landscape.

## Scenes

### 01 – Brand reveal (0.0–8.0 s, 240 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 0–119 | 120 | – | Soft gold light crosses a white field; the actual symbol resolves from it. No other objects. | `logos/yolname-icon.png` | – | Brand file needed |
| 120–239 | 120 | **Yolnâme**<br>Manevi yolculuğunuza eşlik eder. | Symbol moves aside, name appears, then the line. Hold still for the last second. | `logos/yolname-logo.svg` | – | Brand file needed |

**Out:** Light sweep dissolves into the white Home background.

### 02 – Home (8.0–18.0 s, 300 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 240–389 | 150 | **Gününüz tek ekranda**<br>Sıradaki namaz ve kalan süre | Phone rises into place with a slight tilt, settles flat; slow push toward the next-prayer card. | `screenshots/01-home-light.png` | F01 | Verified, retake needed |
| 390–539 | 150 | **Beş bölüm, tek dokunuş** | Real recording: the five tabs open in turn. Camera stays still. | `recordings/01-home-navigation.mp4` | F01 | Verified, retake needed |

**Out:** Tap on Kitaplar pushes in to the Mushaf.

### 03 – Quran reading (18.0–36.0 s, 540 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 540–719 | 180 | **Kur'an-ı Kerim**<br>Medine Mushafı · 604 sayfa | Phone faces the viewer squarely. Slow zoom to a full, readable page. Nothing overlaps the text. | `screenshots/03-quran-mushaf.png` | F02 | Verified, retake needed |
| 720–929 | 210 | **Tilaveti âyet âyet izleyin** | Real recording: the app's own highlight moves through the verses. No recitation audio. | `recordings/02-quran-reader.mp4` | F03 | Verified, retake needed |
| 930–1079 | 150 | **Renkli tecvid** | A complete page, gentle 4% push. No crop through any line of text. | `screenshots/17-quran-full-page.png` | F02 | Verified, retake needed |

**Out:** Page holds; only the caption changes.

### 04 – Understanding and search (36.0–46.0 s, 300 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 1080–1179 | 100 | **Türkçe meâl** | Real switch from page to translation view. | `recordings/09-translation.mp4`<br>`screenshots/04-quran-translation.png` | F04 | Verified, retake needed |
| 1180–1279 | 100 | **Tefsir** | Tafsir open in the reader, title readable. If capture shows it does not open, remove the shot and give its frames to meâl. | `screenshots/05-quran-tafsir.png` | F05 | **PENDING capture** |
| 1280–1379 | 100 | **Âyetlerin içinde arayın** | Type a word, results appear, open one. Typing is sped up at most 1.5×. | `recordings/03-quran-search.mp4`<br>`screenshots/06-quran-search.png` | F06 | **PENDING capture** |

**Out:** Clean cut on the search result opening.

### 05 – Prayer and Qibla (46.0–60.0 s, 420 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 1380–1529 | 150 | **Namaz vakitleri**<br>Kalan süreyle birlikte<br>Note: Vakitler yaklaşık hesaplanır; resmî takvimle karşılaştırın. | Slow scroll through the day's times. Note stays on screen for the whole shot. | `screenshots/07-prayer-times.png` | F07 | Verified, retake needed |
| 1530–1649 | 120 | **Her namaz için ayrı hatırlatma** | One prayer switch is turned on in the real screen. | `recordings/04-prayer-settings.mp4`<br>`screenshots/08-prayer-notifications.png` | F08 | **PENDING capture** |
| 1650–1799 | 150 | **Kıble pusulası** | Real recording: the marker reaches the centre and the app shows Kıble bulundu. | `recordings/08-qibla.mp4`<br>`screenshots/21-qibla-found.png` | F11 | Verified, retake needed |

**Out:** Compass arc carries the eye to the next scene.

### 06 – Prayer tracking (60.0–70.0 s, 300 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 1800–1949 | 150 | **Beş vaktinizi işaretleyin** | One prayer is marked and the day's progress grows. | `recordings/05-worship-tracking.mp4`<br>`screenshots/09-worship-checklist.png` | F09 | **PENDING capture** |
| 1950–2099 | 150 | **Kaza namazlarınızı takip edin** | Calm hold on the make-up list. No celebration effect. | `screenshots/10-qada-tracker.png` | F10 | **PENDING capture** |

**Out:** Progress bar line extends across the frame.

### 07 – Dhikr (70.0–82.0 s, 360 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 2100–2219 | 120 | **Zikirmatik**<br>33, 99 veya serbest hedef | Real taps from 25 to 33; the ring closes. | `recordings/06-dhikr.mp4`<br>`screenshots/11-dhikr-counter.png` | F12 | Verified, retake needed |
| 2220–2289 | 70 | **Zikir ve salavatlar** | The library sheet slides up as it does in the app. | `screenshots/22-dhikr-library.png` | F13 | Verified, retake needed |
| 2290–2359 | 70 | **Geçmişiniz gün gün** | Short hold on the day's entries. | `screenshots/12-dhikr-history.png` | F14 | **PENDING capture** |
| 2360–2459 | 100 | **Esmâü'l-Hüsnâ**<br>99 güzel isim | One name, centred and still. No effects over the Arabic. | `screenshots/23-esma.png` | F15 | Verified, retake needed |

**Out:** Soft dissolve from the name to the dua list.

### 08 – Duas and Hatim (82.0–92.0 s, 300 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 2460–2609 | 150 | **56 Nebevî duâ**<br>Arapça · Türkçe okunuş · anlam | List opens the first dua; hold with Arabic and Turkish reading visible. | `screenshots/25-dua-list.png`<br>`screenshots/26-dua-reader.png` | F16 | Verified, retake needed |
| 2610–2759 | 150 | **Hatim planınızı kurun**<br>Günlük hedef ve ilerleme | Push toward the page progress and daily goal. | `screenshots/27-hatim-plan.png` | F17 | Verified, retake needed |

**Out:** Soft dissolve.

### 09 – Umrah journey (92.0–104.0 s, 360 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 2760–2859 | 100 | **Umre yolculuğunuz bir arada** | Trip details with invented sample data only. | `screenshots/28-journey.png` | F18 | **PENDING capture** |
| 2860–2939 | 80 | **Hazırlık listesi** | Checklist at 5 of 8. | `screenshots/29-umrah-checklist.png` | F19 | **PENDING capture** |
| 2940–3029 | 90 | **Tavaf ve sa'y sayaçları** | Tawaf counter; short push to the lap number. | `screenshots/30-tawaf-counter.png` | F20 | Verified, retake needed |
| 3030–3119 | 90 | **Umre, hac ve kültür turları**<br>Server Turizm | The three tour cards. No prices or dates. | `screenshots/31-home-tours.png` | F21 | Verified, retake needed |

**Out:** Phone moves back to reveal its home screen.

### 10 – Widgets (104.0–108.0 s, 120 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 3120–3239 | 120 | **Ana ekranınızda**<br>Zikirmatik · Namaz vakitleri · Namaz takibi | Phone's real home screen with three widgets; slow drift. | `screenshots/13-widget.png` | F22 | **PENDING capture** |

**Out:** Clean cut.

### 11 – Languages and themes (108.0–114.0 s, 180 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 3240–3344 | 105 | **Beş dilde**<br>Türkçe · English · فارسی · Русский · العربية | Turkish, English and Arabic Home screens side by side; Arabic keeps its right-to-left layout. | `screenshots/14-language-selection.png`<br>`screenshots/38-home-en.png`<br>`screenshots/39-home-ar.png` | F23 | **PENDING capture** |
| 3345–3419 | 75 | **Açık ve koyu tema** | Real theme switch; scene lighting follows it once. | `recordings/07-language-theme.mp4`<br>`screenshots/02-home-dark.png` | F24 | Verified, retake needed |

**Out:** Dark theme fades into the closing background.

### 12 – Call to action (114.0–120.0 s, 180 frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
| 3420–3599 | 180 | **Yolnâme**<br>Google Play'den indirin | Logo and official Google Play badge. All movement ends by frame 3479; hold for four seconds. | `logos/yolname-logo.svg`<br>`store/google-play-badge.png` | – | Brand file needed |

**Out:** End on a still frame.

## Sound

Planned as a complete film without sound. Optional music must be original or licensed. Recitation audio from the app is not used.

## Needed before P03

1. Approval for Remotion to use a local Chromium process when rendering.
2. The priority A captures and brand files in the [capture manifest](../docs/P01-capture-manifest.md), plus the official Google Play badge.
