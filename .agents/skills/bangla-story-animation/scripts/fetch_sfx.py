#!/usr/bin/env python3
"""Download real recorded no-copyright foley/ambience SFX from YouTube via yt-dlp, trim & normalize cleanly."""
import argparse
import subprocess
import tempfile
from pathlib import Path

DEFAULT_SFX_DIR = Path(".agents/Extra Asseets/SFX")


def fetch_sfx(query: str, out_mp3: Path, duration: float, ambience: bool = False, peak_db: float = -2.5):
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        td_path = Path(td)
        raw_tpl = str(td_path / "raw.%(ext)s")
        dl_cmd = [
            "yt-dlp", "--no-playlist", "--quiet", "--no-warnings",
            "-f", "bestaudio/best",
            "--match-filter", "duration < 240",
            "--download-sections", f"*0:00-0:{int(max(20, min(55, duration + 12))):02d}",
            "-o", raw_tpl,
            f"ytsearch3:{query}",
            "--max-downloads", "1",
        ]
        res = subprocess.run(dl_cmd, capture_output=True, text=True)
        files = [p for p in td_path.iterdir() if p.is_file() and not p.name.endswith(".part")]
        if not files:
            raise RuntimeError(f"yt-dlp failed for {query!r}: {res.stderr.strip()[:200]}")
        src = files[0]

        tmp_wav = td_path / "trim.wav"
        af_parts = []
        if not ambience:
            af_parts.append("silenceremove=start_periods=1:start_silence=0.04:start_threshold=-38dB")
        af_parts.append(f"atrim=0:{duration:.2f}")
        fade_in = 1.0 if ambience else 0.02
        fade_out = 1.2 if ambience else min(0.25, duration * 0.25)
        af_parts.append(f"afade=t=in:st=0:d={fade_in:.2f}")
        af_parts.append(f"afade=t=out:st={max(0.05, duration - fade_out):.2f}:d={fade_out:.2f}")

        subprocess.run([
            "ffmpeg", "-y", "-v", "error", "-i", str(src),
            "-af", ",".join(af_parts), "-ar", "44100", "-ac", "2", str(tmp_wav)
        ], check=True)

        det = subprocess.run(
            ["ffmpeg", "-i", str(tmp_wav), "-af", "volumedetect", "-f", "null", "-"],
            capture_output=True, text=True
        ).stderr
        max_db = -3.0
        for line in det.splitlines():
            if "max_volume:" in line:
                try:
                    max_db = float(line.split("max_volume:")[1].split("dB")[0].strip())
                except ValueError:
                    pass
        gain_db = peak_db - max_db
        subprocess.run([
            "ffmpeg", "-y", "-v", "error", "-i", str(tmp_wav),
            "-af", f"volume={gain_db:.2f}dB",
            "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)
        ], check=True)
        print(f"Saved {out_mp3} ({duration:.1f}s, gain {gain_db:+.1f}dB -> {peak_db:.1f}dB peak)")


def main():
    p = argparse.ArgumentParser(description="Fetch a real no-copyright SFX clip from YouTube via yt-dlp")
    p.add_argument("--query", required=True, help="YouTube search query (e.g. 'wooden door creak sound effect no copyright')")
    p.add_argument("--out", required=True, help="Output MP3 filename (saved in .agents/Extra Asseets/SFX/ if relative)")
    p.add_argument("--duration", type=float, default=2.5, help="Clip duration in seconds")
    p.add_argument("--ambience", action="store_true", help="Ambient bed mode (keeps start, 1s smooth fades)")
    args = p.parse_args()
    out_path = Path(args.out)
    if not out_path.is_absolute() and len(out_path.parts) == 1:
        out_path = DEFAULT_SFX_DIR / out_path
    fetch_sfx(args.query, out_path, args.duration, args.ambience)


if __name__ == "__main__":
    main()
