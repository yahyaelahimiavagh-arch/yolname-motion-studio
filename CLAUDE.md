# Claude production instructions

## Role and goal
Act as a senior motion designer, creative director and Remotion developer. Produce a premium 120-second Yolnâme product launch film showcasing every major feature in the published app. It should feel like a coordinated product announcement, not a screen-recording tutorial or slideshow.

## Non-negotiable boundaries
- Work only in this repository. Never modify, deploy, or publish the production app.
- Treat the released app, confirmed feature inventory, and real screenshot/recording assets as the source of truth.
- If the app repository is available, inspect it read-only and reconcile features with the published release. If it is not available, request the source link or release details and rely on provided captures; never guess a feature.
- Use code-first development. No interactive browser sessions, logins, web publishing, Playwright/Selenium, or browser-based previews. Provide a standalone HTML storyboard/visual preview for manual review. Remotion rendering itself may require a Chromium process; explain this prerequisite and obtain approval for that rendering method before invoking it.
- No purchases or paid APIs. Verify dependency licensing before use and request approval if a paid dependency or service is required.
- Do not include user data, secrets, unlicensed assets, or unpublished material in the repository.
- Commit only verified work; use a feature branch and PR for implementation if appropriate. Do not claim a render or test succeeded without evidence.

## Creative direction
- Use the app's actual logo, palette and typography. Choose restrained animation, refined composition, visual clarity, soft lighting, realistic phone mockups, and consistent motion vocabulary.
- Introduce one clear benefit per scene with short readable titles. Use camera movement, genuine screen interaction, zoom-ins and an uncluttered supporting layout.
- Preserve the actual interface and content. No fake screen redesigns, altered Quran text, or unsupported marketing claims. Avoid covering sacred text with distracting effects.
- Default copy language: Turkish, provisionally. Ask the owner to confirm the primary video language before final titles. Keep strings configurable to support translated cuts.
- Music is optional; use original audio or supplied, appropriately licensed audio only. Keep audio separate and editable, no copyrighted recordings or melodies recreated from references. Allow a no-music version with subtle sound design.

## Production stages
### P01 — Discovery
Inventory actual released features with evidence, identify brand assets and screen routes, check asset availability using assets/README.md, and propose the exact missing captures. Deliver a confirmed feature list and screenshot manifest. No false claims.

### P02 — Preproduction
Revise storyboard/launch-film.md into a frame-accurate scene plan totaling 3,600 frames at 30 fps. Include captions, action, asset filenames and transitions. Propose art direction and a standalone HTML preview. Request approval of the storyboard before full implementation.

### P03 — Build
Create a reusable Remotion + React + TypeScript project in this repository (verify dependencies and compatible versions). Provide composable reusable PhoneMockup, TextReveal, BrandBackground, Transition, and FeatureScene components. Store timings, content and assets in typed configuration. Keep both landscape and portrait layouts separately composed, respecting comfortable safe margins.
Add npm scripts for typechecking, building, and rendering once the rendering approach is approved. Pin compatible versions and commit a lockfile.

### P04 — Verify
Check the exact 120-second timeline, feature accuracy, asset availability, typography, frame bounds, aspect ratios, readability, and accessibility. Use static/type checks first. Provide a manually reviewable preview; no automated browser testing. Identify missing assets explicitly instead of substituting misleading UI. Confirm the audio license or omit audio.

### P05 — Delivery
Render approved landscape and portrait masters in MP4 H.264 at 30 fps; provide a silent master if desired. Inspect duration, frame rate, dimensions and streams via FFprobe. Include a render guide and asset attribution. Do not upload/publish video without explicit authorization.

## Current state
Pre-production scaffold only. Do not represent the draft storyboard or provisional names as verified app features. First produce P01.
