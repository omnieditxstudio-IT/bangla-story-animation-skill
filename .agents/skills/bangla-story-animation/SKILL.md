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
2. **Cinematic Camera Grammar, Grounded Staging & Visual Consistency (Never Static Slides)**:
   - **Single Locked World Camera (`BanglaEngine.dollyTo`)**: Always place background, furniture, props, and characters inside **ONE single `<g transform="${E.dollyTo(w, h, fx, fy, zoom, shakeX, shakeY)}">` camera group** so the floor, sofas, and character feet move together as one solid physical space—NEVER scale background and foreground at different rates (which makes characters float or slide off furniture) and NEVER animate character `scale`/`y` mid-shot to fake a zoom or step forward.
   - **Purposeful, Noticeable Camera Movement (`E.dollyTo`, `E.cameraShake`)**: Avoid invisible `1.00 -> 1.04` creeps. Use real film grammar:
     - **Face-targeted Dolly-In (`E.dollyTo`)**: Zoom smoothly (`1.06 -> 1.48`) directly onto a character's face/upper torso during emotional dialogue or realizations (`E.dollyTo` auto-clamps to edge-safe bounds so no dark margins appear).
     - **Camera Pan Between Speakers**: Smoothly pan (`fx` from speaker A to speaker B across `0.6–1.0s`) while zoomed in (`1.25–1.45×`) during tense confrontations.
     - **Establishing Wide Pull-Out / Sweep** (`1.22 -> 1.00`) when introducing a new location.
     - **Subtle Impact Micro-Shake (`E.cameraShake`)**: Damped `0.3s` shake on peak dramatic moments.
   - **Persistent Cast, 180-Degree Continuity & Edge-Safe Camera (`BanglaEngine.filmGrade`)**:
     - Keep every character present in a scene persistent across consecutive shots (never make background characters suddenly vanish/pop back in—let the camera zoom/pan frame who is visible!).
     - Keep characters consistent in outfit, scale, ground `y`, and strict left/right screen geography (180-degree film rule—never swap two characters' left/right sides between consecutive shots such as standing -> hugging!).
     - Keep recurring props visually identical across states (e.g. a closed vs. opened cloth *putli* must keep the same cloth color), wrap forearms/hands solidly around held children or objects (never floating), and clamp zoomed camera focus (`fx`, `fy`) inside viewport bounds so pans never expose black canvas bars.
     - Keep environments architecturally cohesive (e.g., use `villageWeddingCourtyard` over the same village home for village weddings) and apply `BanglaEngine.filmGrade(w, h, mood, tension)` on every shot.
   - **Clean Transitions (`BanglaEngine.transitionDip`)**: Use `0.25–0.35s` soft dip-to-parchment or dip-to-black only between major scene/time jumps; use crisp cuts or camera pans within a scene.
3. **Active, Glitch-Free Character Animation, 3/4 Profiles & Storytelling vs. Dialogue Lip-Sync**:
   - **Never leave characters frozen like cardboard**: Animate real movement every 2–4 seconds—walking into/across frame (`walk: 1` hip-pivoted stride + bob), waist-pivoted leaning/bowing (`bodyLean`, `crouch`), animated sliding tears (`E.animatedTear`), dynamic eye gaze (`gazeX`) tracking the speaker, swaying saree *anchol* (`wind`), and smooth `E.lerpPose` transitions (`idle`, `talking`, `pointing`, `accusing`, `foldHands`, `wipeTear`, `handOut`, `pleading`, `sad`, `hips`, `crossed`, `working`, `thinking`).
   - **3/4 Profiles, Scene Lighting & Cinema Portrait Close-Ups**: Use `turn: 0.35–0.45` so conversing characters face *each other* in 3/4 view, match scene atmosphere with `lightTint` (`moonlight | lamp | dawn | pale`), `rimLight`, and `shadowDir`, and cut to `E.drawPortraitCloseup(...)` on peak emotional realizations or reveals instead of over-zooming full-body rigs.
   - Set `seated: true` whenever a character sits on a sofa, chair, or bench so legs bend properly instead of floating.
   - **Storytelling vs. Dialogue Delivery Rule (Mandatory)**: Every voiceover mixes **Storytelling** (narrator) and **Dialogue Delivery** (characters speaking, often with distinct multi-voice audio). Enable 4-shape phonetic lip-sync (`speaking: true` with continuous `rms`) **ONLY during Dialogue Delivery** and **ONLY on the exact character delivering that line**—including multi-speaker flashbacks (split speaker windows cleanly by quoted lines; never lip-sync on lead-in `"আব্বা বললেন"` or post-dialogue storytelling). Never keep `reaction: 'shocked'` active during a character's speaking window (it overrides mouth visemes). During **Storytelling**, keep `speaking: false` on all characters.
   - Use smooth blink curves, eyebrow mood shifts (`neutral`, `worried`, `sad`, `wistful`, `angry`, `surprised`, `happy`), and reactive background listeners (`O` mouth, head tilt).
4. **Narrative Visual Rhythm (2–4s Shots) & Tone-Matched SFX**:
   - Never hold one static framing for 6–8 seconds; cut, pan, or dolly-in on every emotional beat (every 2–4 seconds).
   - Whenever numbers, years (`২ বছর`), or money (`৳১৫,০০০`) are emphasized, cut to or overlay a clean conceptual motion card.
   - **Tone-Matched Real SFX & Scene-Locked Layering Rule (Mandatory)**: Serious/emotional Bangla stories MUST NOT use meme, cartoon, or game-show SFX (`shock_vine_boom`, `cash_register_cha_ching`, `tada_success`, `ding_idea`, `sad_trombone`, `cartoon_bonk`, `wrong_buzzer`) and MUST NOT use synthetic/AI-generated numpy beeps. Whenever a needed natural foley or ambience (`night_crickets`, `frog_pond`, `door_creak`, `leaf_crunch`, `phone_ring`, `footsteps_stop`, `launch_horn`, `bus_brake`, `tin_box_open`, `paper_rustle`, etc.) is not already in `.agents/Extra Asseets/SFX/`, **download real recorded no-copyright SFX from YouTube via [fetch_sfx.py](./scripts/fetch_sfx.py)** (`yt-dlp`), trim leading silence, and normalize to `-2.5 dB`. Always set explicit `"at"` and `"duration"` on every cue in `sfx.json` (`render_video.py` auto-trims + crossfades each cue) so ambience like `night_crickets.mp3` stays strictly inside quiet night scenes and NEVER bleeds into daytime, dawn, or flashback cuts. Reserve comedic SFX strictly for explicitly lighthearted/funny scripts.
5. **Clean, cinematic visuals & Local Bangla Typography (No Continuous Captions by Default)**:
   - **No continuous caption/subtitle bar and no top heading pills** unless the user explicitly asks for captions. Let the visual storytelling, acting, and voiceover carry the story cleanly.
   - **Rare, purposeful on-screen text only where needed**: Check locally installed Bangla fonts first (e.g., `FN Mamun Masud Unicode` for calligraphic theatrical titles, `Li Ador Noirrit` / `Ekushey Lal Sabuj` / `SolaimanLipi` for clean editorial text, falling back to `Hind Siliguri` / `Nirmala UI`). Use text sparingly for diegetic props (phone screen, land deed, shop sign), key numbers/amounts (`৳৫০,০০০`), or cohesive cinema cliffhanger/outro slates.
   - If the user explicitly requests captions, highlight 1–2 emotional keywords in terracotta (`#C8553D`) or amber (`#D99B26`) and respect bottom safe zones.
6. **Continuous Visual Evolution & Open-Ended Serialized Universe (Anti-Template Rule)**:
   - **Always upgrade and evolve visuals across videos**: Never stamp out multiple episodes from one identical room/layout template (protects viewer retention and YouTube/Facebook monetization authenticity). Every new episode or story MUST introduce fresh bespoke environments, custom narrative inserts, varied lighting moods, and distinct visual framing.
   - **Different stories = different casts & worlds**: Give each standalone story or arc its own distinct character designs, outfits, color palette, and Bangladeshi setting (village, city, ancestral *paka dalan*, riverside, market, etc.).
   - **Open-ended "Marvel-style" serialized continuity**: For ongoing multi-part series with evolving twists and unplanned future arcs, lock returning characters' exact outfits, hairstyles, and colors in a shared `build/series_cast.json` bible so continuity stays 100% intact across episodes while new characters, new locations, and unexpected plot twists keep expanding the universe. Promote reusable new environments/props back into `environments.js` and `cast_props.js` as the library grows.

## 5-Step Production Workflow

### Step 1: Launch Background Transcription & Build Visuals in Parallel

**Never sit idle waiting for transcription when the user provides a written Bangla script.** Kick off [analyze_audio.py](./scripts/analyze_audio.py) in the background immediately (e.g., `WaitMsBeforeAsync: 500` after any requested `atempo` speedup):

```powershell
python ".agents/skills/bangla-story-animation/scripts/analyze_audio.py" --audio "<voiceover.mp3>" --out "build/timeline.json" --fps 30
```

While Whisper runs in the background, **immediately use the written Bangla script** to:
1. Classify every quoted line (`dialogue` -> exact speaker) vs. narrator line (`storytelling` -> `speaking: false` on all characters).
2. Lock returning characters (`build/series_cast.json`) and design any new non-cloned characters.
3. Author bespoke environments, cinema inserts, props, foley/BGM helpers, and the visual scene functions in `build/animation.html` with clean timestamp variables (`T` / `DIALOGUE_WINDOWS`).

Once `build/timeline.json` finishes (`duration`, `fps`, `total_frames`, `segments`, `rms`), reconcile the Whisper timestamps + RMS speech islands against the written script and plug the exact seconds into `T`, `DIALOGUE_WINDOWS`, and the SFX/BGM cues—zero wasted wait time and sub-`0.1s` sync accuracy.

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

### Step 4: Full-Timeline Visual & SVG Validation (Mandatory Before Full Render)

Run [validate_scene.py](./scripts/validate_scene.py) to validate SVG XML/determinism AND generate labeled `4×3` contact sheets covering **every scene beat** across the entire timeline, then inspect every contact sheet with `read_file`:

```powershell
python ".agents/skills/bangla-story-animation/scripts/validate_scene.py" --html "build/animation.html" --timeline "build/timeline.json" --preset parchment-drama --samples 24 --out-dir "build/qa_sheets"
```

Audit **every tile** on every contact sheet for:
- Proper human-to-house/furniture scale (characters never taller than houses, seated characters solidly on cushions, zero floating feet).
- Clean arm/character separation (no pointing arm poking through another character's face/shoulder).
- Visual variety (insert close-ups, varied room/courtyard angles, atmospheric lighting—no flat empty sky or 60-second identical framing).
- Clean Bangla font shaping and safe-zone subtitle clearance.

Fix EVERY defect found in `build/animation.html` and re-run `validate_scene.py` until every tile passes before rendering the final MP4.

### Step 5: Render Final MP4 & Verify

Pipe deterministic frames directly to `ffmpeg` and mux the user's original voiceover (optionally layering subtle SFX cues via `--sfx build/sfx.json` and an auto-ducked ambient film score via `--bgm build/bgm.mp3 --bgm-volume 0.14`, see [extra-assets.md](./references/extra-assets.md)):

```powershell
python ".agents/skills/bangla-story-animation/scripts/render_video.py" --html "build/animation.html" --timeline "build/timeline.json" --audio "<voiceover.mp3>" --sfx "build/sfx.json" --bgm "build/bgm.mp3" --preset moner-uthon --out "output/story.mp4"
```

Verify the final file exists, has both video + audio streams, and matches the voiceover duration via `ffprobe`.
