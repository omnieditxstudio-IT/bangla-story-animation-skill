# Extra Assets & SFX Catalog

All external assets live in `.agents/Extra Asseets/` (note the exact folder spelling) and can be embedded directly in `animation.html` via `BanglaAssets.extraSvg(relPath, x, y, w, h)` or mixed into the final MP4 via `render_video.py --sfx`.

> **Rule of thumb:** Use these SVGs for rich outdoor environments, crowds, animals, and secondary props; keep `BanglaEngine.drawCharacter()` for main speaking actors so they retain real-time voice lip-sync and smooth pose interpolation.

## 1. Outdoor Environments (`animated_cartoon_environment_pack/`)
- `animated_cartoon_environment_pack/01_sunny_meadow.svg`
- `animated_cartoon_environment_pack/02_forest_clearing.svg`
- `animated_cartoon_environment_pack/03_tropical_beach.svg`
- `animated_cartoon_environment_pack/04_mountain_lake.svg`
- `animated_cartoon_environment_pack/05_starlit_meadow.svg`

## 2. Educational & Community Pack (`educational_cartoon_asset_pack/`)
- **Scenes (`scenes/`):** `classroom_background.svg`, `living_room_background.svg`, `village_park_background.svg`
- **Crowds (`crowds/`):** `classroom_crowd.svg`, `community_crowd.svg`
- **Characters (`characters/`):** `boy_student.svg`, `girl_student.svg`, `little_child.svg`, `female_teacher.svg`, `older_man.svg`, `older_woman.svg`
- **Animals (`animals/`):** `bird.svg`, `cat.svg`, `cow.svg`, `dog.svg`, `goat.svg`
- **Props (`props/`):** `backpack.svg`, `ball.svg`, `books_stack.svg`, `potted_plant.svg`, `school_desk.svg`, `wall_clock.svg`

## 3. Sound Effects (`SFX/` — 41 MP3s)
Use tastefully at low volume (`0.14–0.22` for ambient beds, `0.35–0.62` for point foley) with explicit `"at"` and `"duration"` in `sfx.json` so SFX never bleed across scene cuts. Fetch additional real no-copyright SFX anytime via `scripts/fetch_sfx.py` (`yt-dlp`):
- **Real Recorded Foley & Night/Village Ambience (11 YouTube-sourced MP3s):** `night_crickets.mp3`, `frog_pond.mp3`, `leaf_crunch.mp3`, `torch_click.mp3`, `door_creak.mp3`, `launch_horn.mp3`, `bus_brake.mp3`, `phone_ring.mp3`, `tin_box_open.mp3`, `paper_rustle.mp3`, `footsteps_stop.mp3`
- **Transitions & UI pops:** `whoosh_transition.mp3`, `pop_bubble.mp3`, `ding_idea.mp3`, `camera_shutter.mp3`, `magic_sparkle.mp3`, `tada_success.mp3`
- **Drama & tension:** `heartbeat_tension.mp3`, `shock_vine_boom.mp3`, `thunder_lightning.mp3`, `crickets_awkward.mp3`, `sad_trombone.mp3`, `drumroll.mp3`, `record_scratch.mp3`
- **Money & daily life:** `cash_register_cha_ching.mp3`, `footsteps_walk.mp3`, `birds_chirping.mp3`, `applause_clap.mp3`
- **Animals & comedy accents:** `cat_meow.mp3`, `cow_moo.mp3`, `dog_bark.mp3`, `laugh_chuckle.mp3`, `evil_laugh.mp3`, `cartoon_bonk.mp3`, `cartoon_jump_boing.mp3`, `cartoon_spin.mp3`, `banana_slip.mp3`, `ba_dum_tss.mp3`, `fire_whoosh.mp3`, `wrong_buzzer.mp3`, `cartoon_fart.mp3`
