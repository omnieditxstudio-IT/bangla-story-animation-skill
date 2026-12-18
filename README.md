# Bangla Story Animation Skill

**Non-robotic, emotionally meaningful 2D Bangla story animations—driven by your human voiceover.**

<table align="center">
  <tr>
    <td align="center">
      <a href="./assets/story_30s.mp4">
        <img src="./assets/story_30s.gif" alt="30-second Bangla Story Animation — বাবার নীরব হিসাব" width="290" />
      </a>
      <br />
      <b>30s Full Story (Voiceover + SFX)</b><br />
      <sub><a href="./assets/story_30s.mp4">Watch full 1080×1920 MP4 (with audio)</a></sub>
    </td>
    <td align="center">
      <a href="./assets/demo.mp4">
        <img src="./assets/demo.gif" alt="6-second Asset & Physics Showcase" width="290" />
      </a>
      <br />
      <b>6s Asset & Physics Showcase</b><br />
      <sub><a href="./assets/demo.mp4">Watch full 1080×1920 MP4</a></sub>
    </td>
  </tr>
</table>

## Why This Exists
AI videos usually look robotic—static slides, jittery limbs, and Western clip-art. This agent skill brings Bangladeshi cultural warmth, real-world physics, camera zooming, clean beat transitions, and dialogue-only lip-sync to your voiceover in **9:16**, **4:5**, or **16:9**.

## What's Inside (v2 Cinema Upgrade)
- **26 Animated Worlds:** Village homes, two-story *Paka Dalan* mansions, shamiyana wedding courtyards, moonlit pond & bamboo groves with parting clouds, paddy fields, river ghats, schools, Dhaka streets, rooftops, kitchens, hospitals, train stations, Eid nights & more.
- **28 South Asian Characters, 3/4 Profiles & Cinema Portraits:** Natural adult proportions, 3/4 turned conversation views, 4-shape phonetic dialogue-only lip-sync, GPU scene lighting tints + rim highlights (`moonlight`, `lamp`, `dawn`, `pale`), and dedicated `drawPortraitCloseup` bust close-ups.
- **12 Physics Effects + 33 Foley/SFX + Auto-Ducked BGM:** Rain with splashes, lightning decay, fluttering leaves/petals, fireflies, sunbeams, buoyant boats, realistic dramatic foley (`door_creak`, `leaf_crunch`, `phone_ring`), and FFmpeg sidechain-ducked `--bgm` mixing.
- **Automated Pre-Render QA & Fast Multi-Core Render:** `validate_scene.py` catches SVG/JS bugs and builds labeled 4×3 contact sheets before parallel Chromium + FFmpeg workers render at **45–60+ fps**.
- **Anti-Template Serialized Storytelling:** Clean caption-free cinema mode by default, local Bangla calligraphic/editorial font support, and shared Cast Bibles for evolving multi-part story universes.

## Quick Start
1. Drop your Bangla voiceover (`.mp3` / `.wav`) into the workspace.
2. Analyze timing & lip-sync envelope:
   ```powershell
   python ".agents/skills/bangla-story-animation/scripts/analyze_audio.py" --audio "voiceover.mp3" --out "build/timeline.json"
   ```
3. Direct `build/animation.html` using [SKILL.md](.agents/skills/bangla-story-animation/SKILL.md) and [asset-catalog.md](.agents/skills/bangla-story-animation/references/asset-catalog.md), validate contact sheets, then render:
   ```powershell
   python ".agents/skills/bangla-story-animation/scripts/validate_scene.py" --html "build/animation.html" --timeline "build/timeline.json" --preset moner-uthon --out-dir "build/qa"
   python ".agents/skills/bangla-story-animation/scripts/render_video.py" --html "build/animation.html" --timeline "build/timeline.json" --audio "voiceover.mp3" --sfx "build/sfx.json" --bgm "build/bgm.mp3" --preset moner-uthon --out "output/story.mp4"
   ```

*Requirements: Python 3.10+, Playwright (local Chrome/Edge), FFmpeg, and OpenAI Whisper (optional for ASR).*
