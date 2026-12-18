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

## What's Inside
- **23 Animated Worlds:** Village homes, paddy fields, river ghats, ponds, schools, Dhaka streets, rooftops, kitchens, hospitals, train stations, weddings, Eid nights & more.
- **27 Tall South Asian Characters & 9 Animals:** Natural adult proportions, authentic outfits (`panjabi`, `saree`, `lungi`, `kurta-dupatta`, `gamcha`), smooth pose interpolation, and dialogue-only RMS lip-sync.
- **12 Physics Effects + 30 SFX:** Rain with ground splashes, thunderstorm lightning decay, fluttering leaves/petals, fireflies, sunbeams, buoyant boats, camera zoom/dip transitions, and timed FFmpeg audio mixing.
- **Fast Multi-Core Render:** Deterministic Playwright + FFmpeg pipeline running across parallel CPU workers (`30+ fps` faster than real-time).

## Quick Start
1. Drop your Bangla voiceover (`.mp3` / `.wav`) into the workspace.
2. Analyze timing & lip-sync envelope:
   ```powershell
   python ".agents/skills/bangla-story-animation/scripts/analyze_audio.py" --audio "voiceover.mp3" --out "build/timeline.json"
   ```
3. Direct `build/animation.html` using [SKILL.md](.agents/skills/bangla-story-animation/SKILL.md) and [asset-catalog.md](.agents/skills/bangla-story-animation/references/asset-catalog.md), then render:
   ```powershell
   python ".agents/skills/bangla-story-animation/scripts/render_video.py" --html "build/animation.html" --timeline "build/timeline.json" --audio "voiceover.mp3" --out "output/story.mp4"
   ```

*Requirements: Python 3.10+, Playwright (local Chrome/Edge), FFmpeg, and OpenAI Whisper (optional for ASR).*
