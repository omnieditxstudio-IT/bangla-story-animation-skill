---
name: bangla-story-animation
description: >-
  Direct and render non-robotic, emotionally meaningful 2D vector/SVG Bangla
  story animations synced to a user-provided voiceover (Gyan Kotha, Sanjoy RB,
  Moner Uthon, and Growth Logic BD styles). Use when the user provides a Bangla
  voiceover or story and wants a polished animated video in 9:16, 4:5, or 16:9.
---

# Bangla Story Animation Skill

Turn a user-provided Bangla voiceover into a cohesive, emotionally resonant 2D vector/SVG animated story video—with real voice-driven lip-sync, South Asian cultural authenticity, cinematic shot variety, and crisp Bangla typography.

## Inputs to Confirm

Before starting, collect (or infer from the workspace):
1. **Voiceover file** (`.mp3`, `.wav`, `.m4a`) — always provided by the user. Never replace it with robotic TTS unless explicitly asked.
2. **Optional Bangla script** — improves subtitle spelling and conjunct accuracy over raw ASR.
3. **Visual preset & aspect ratio** (see [visual-presets.md](./references/visual-presets.md)):
   - `parchment-drama` (**9:16** `1080x1920`, default) — Gyan Kotha / Sanjoy RB warm parchment + terracotta accents + frosted subtitle card + chapter pills.
   - `moner-uthon` (**4:5** `1080x1350`) — atmospheric storybook with paper grain, day/night mood lighting, and bottom dark-navy karaoke subtitle band.
   - `growth-logic` (**16:9** `1920x1080`) — vibrant Bangladeshi business/explainer with detailed environments, horizontal pans, character nameplates, and floating stat callouts (no permanent subtitle bar).
4. **Optional channel/brand name** (e.g., `জ্ঞান কথা`, `মনের উঠোন`) for the top brand pill.

## Anti-Robotic Direction Rules (Mandatory)

These 5 rules separate meaningful animated stories from robotic AI slideshows:

1. **Bangladeshi cultural specificity**: Stage scenes with authentic details—grilled windows with wooden shutters, wall clocks, Bangla wall calendars (`সোমবার`), festive triangular bunting, teacups, `বাজার সদাই` bills, panjabi/lungi/saree/kurta-dupatta/hijab/tupi, `নগদ` counters, dorm bunk beds—never generic Western clip-art.
2. **Cinematography, Camera Zooming & Simple Transitions (Never Static Slides)**:
   - Build 3 depth planes: background room/crowd/sky, midground props/furniture, foreground characters.
   - Vary shot sizes across emotional beats: wide establishing -> medium two-shot -> dramatic foreground close-up (keeping background listeners visible at smaller scale) -> conceptual motion card.
   - **Camera Zooming (`BanglaEngine.cameraTransform`)**: Apply subtle, continuous eased motion on every shot—slow push-in (`zoom 1.00 -> 1.06`) during tension or emotional dialogue, gentle pull-out (`1.06 -> 1.00`) for wide reveals, and smooth horizontal pans (`panX`) across wide `16:9` / `4:5` rooms.
   - **Simple, Clean Transitions (`BanglaEngine.transitionDip`)**: Use tasteful `0.25–0.35s` soft dip-to-parchment (`#E8DFD1`) or dip-to-black (`#141210`) between scene/location changes, crisp hard cuts on dialogue back-and-forth, and smooth `easeOutBack` pop-in for stat/expense cards. Avoid flashy or robotic spin/wipe effects.
3. **Expressive, glitch-free character acting & Storytelling vs. Dialogue Lip-Sync**:
   - Always use `BanglaEngine.POSES` (`idle`, `talking`, `pointing`, `accusing`, `phone`, `sad`, `hips`, `crossed`, `working`, `pleading`, `thinking`) and `BanglaEngine.lerpPose(poseA, poseB, alpha)` to smoothly interpolate between poses—never jump raw arm angles on a single frame.
   - Set `seated: true` whenever a character sits on a sofa, chair, or bench so legs bend properly instead of floating.
   - **Storytelling vs. Dialogue Delivery Rule (Mandatory)**: Every voiceover mixes **Storytelling** (narrator) and **Dialogue Delivery** (characters speaking, often with distinct multi-voice audio). Enable lip-sync (`speaking: true` with continuous `rms`) **ONLY during Dialogue Delivery** and **ONLY on the exact character delivering that line**. During **Storytelling**, keep `speaking: false` on all characters (use natural expressions, blinks, breathing, and gestures without mouth movement).
   - Use smooth blink curves, eyebrow mood shifts (`neutral`, `worried`, `sad`, `angry`, `surprised`, `happy`), and reactive background listeners (`O` mouth, head tilt).
4. **Narrative visual rhythm (4–7s beats)**:
   - Change shot, framing, gesture, or visual card every 4–7 seconds on natural sentence/emotional beats.
   - Whenever the narrator mentions numbers, years (`২ বছর`), money (`৳১২,০০০/মাস`), or comparisons (`বাজার সদাই` vs `bill`), cut to or overlay a clean animated stat/counter/bill card.
5. **Clean, high-contrast Bangla typography**:
   - Always render in Chromium with `Hind Siliguri` / `Noto Sans Bengali` (fallback `Nirmala UI`) so Bangla conjuncts (যুক্তবর্ণ) shape flawlessly.
   - Highlight 1–2 emotional keywords per subtitle in terracotta (`#C8553D`) or use amber (`#D99B26`) word-by-word karaoke highlight in `moner-uthon` mode. Respect Reels/Shorts bottom UI safe zones (`>= 220px` bottom clearance in 9:16).

## 5-Step Production Workflow

### Step 1: Analyze the Voiceover

Run [analyze_audio.py](./scripts/analyze_audio.py) on the user's audio file:

```powershell
python ".agents/skills/bangla-story-animation/scripts/analyze_audio.py" --audio "<voiceover.mp3>" --out "build/timeline.json" --fps 30
```

This produces `build/timeline.json` containing:
- `duration`, `fps`, `total_frames`
- `segments` (Bangla text + start/end + word-level timestamps from Whisper)
- `rms` (normalized `0.0–1.0` per-frame audio energy for exact lip-sync)

If the user supplied a written Bangla script, reconcile any Whisper misspellings in `segments` against the script before directing.

### Step 2: Direct the Storyboard (Classify Storytelling vs. Dialogue First)

**Before writing any animation code**, analyze the voiceover audio and transcript to tag every segment as either:
- `mode: "storytelling"` (`speaker: null` — narrator voice; **all characters have `speaking: false`**)
- `mode: "dialogue"` (`speaker: "<character_id>"` — character voice; **lip-sync `speaking: true` ONLY on that character**)

When the user supplies multi-voice audio, map each distinct voice to its matching on-screen character so the wrong character never lip-syncs.

Write `build/storyboard.json` mapping the full voiceover duration into 4–7 second beats. Each beat defines:
- `start`, `end`, `chapter` (short Bangla chapter pill label), `mode` (`storytelling` | `dialogue`), `speaker` (`null` or character ID)
- `shot` (`wide`, `two-shot`, `closeup`, `card`), `camera` (`zoomFrom`, `zoomTo`, `panXFrom`, `panXTo`), and `transition` (`cut` | `dip-parchment` | `dip-black` | `card-pop`)
- `setting` (room/outdoor/night-dorm/shop + lighting mood)
- `cast` (who is in frame, `speaking` flag matching `mode`/`speaker`, pose, eyebrow mood, gaze)
- `subtitle` (concise 1–2 line Bangla text + `highlight` word) or `callout` (`label`, `value`)

### Step 3: Author `build/animation.html`

Create a single self-contained `build/animation.html` that loads [engine.js](./resources/engine.js) and exposes:

```js
window.renderFrame = function (timeSec, rms) {
  // Deterministic SVG update for exact frame at timeSec with lip-sync energy rms (0..1)
};
```

Rules for `animation.html`:
- Zero `requestAnimationFrame`, zero CSS `transition`/`animation` timers—100% deterministic from `timeSec` and `rms`.
- Always use responsive fullscreen framing (`html, body { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; background: #141210; }` and `svg { width: 100%; height: 100%; max-width: 100vw; max-height: 100vh; aspect-ratio: ...; }`) with full-bleed `topY: 0` backgrounds so both Playwright renders and desktop fullscreen previews fit cleanly without cropping.
- Load `Hind Siliguri` from Google Fonts with `Nirmala UI` local fallback.
- Use the modular asset suite documented in [asset-catalog.md](./references/asset-catalog.md): `BanglaEngine` ([engine.js](./resources/engine.js)), `BanglaFX` ([fx.js](./resources/fx.js) for rain, thunderstorm, leaves, fireflies, clouds, birds, mist, fairy lights), `BanglaEnvs` ([environments.js](./resources/environments.js) for 17 animated village/city/expat/event environments), `BanglaCast` ([cast_props.js](./resources/cast_props.js) for 21 character presets, 5 crowds, 6 animals, and 11 story objects), plus external pack SVGs via `BanglaAssets.extraSvg(...)` ([extra-assets.md](./references/extra-assets.md)).
- Follow the **Selective Physics Rule**: keep buildings, furniture, and static household objects grounded/solid; animate only elements governed by natural physics (wind-swaying trees/garlands, buoyant boats/ducks, rain/thunderstorm, flutter leaves, fireflies, clouds, birds, spinning fans, lantern swing, ECG trace).

### Step 4: Visual Keyframe QA (Mandatory Before Full Render)

Render 6 keyframe previews across the timeline and inspect them with `read_file`:

```powershell
python ".agents/skills/bangla-story-animation/scripts/render_video.py" --html "build/animation.html" --timeline "build/timeline.json" --preset parchment-drama --preview "build/preview"
```

Check every preview PNG for:
- Clean Bangla font shaping (no broken conjuncts or tofu boxes).
- No subtitle/card overlap with characters or Reels UI safe zones.
- Expressive poses, clear visual hierarchy, and non-cluttered staging.

Fix any visual issues in `build/animation.html` and re-verify before full render.

### Step 5: Render Final MP4 & Verify

Pipe deterministic frames directly to `ffmpeg` and mux the user's original voiceover (optionally layering subtle SFX cues from `.agents/Extra Asseets/SFX/` via `--sfx build/sfx.json`, see [extra-assets.md](./references/extra-assets.md)):

```powershell
python ".agents/skills/bangla-story-animation/scripts/render_video.py" --html "build/animation.html" --timeline "build/timeline.json" --audio "<voiceover.mp3>" --sfx "build/sfx.json" --preset parchment-drama --out "output/story.mp4"
```

Verify the final file exists, has both video + audio streams, and matches the voiceover duration via `ffprobe`.
