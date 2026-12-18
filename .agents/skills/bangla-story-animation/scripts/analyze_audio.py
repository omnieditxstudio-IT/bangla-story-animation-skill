"""Analyze a user-provided Bangla voiceover into timeline.json (duration, RMS lip-sync, Whisper segments)."""
import argparse
import json
import math
import struct
import subprocess
from pathlib import Path


def probe_duration(audio_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(audio_path),
        ],
        text=True,
    ).strip()
    return float(out)


def extract_rms_envelope(audio_path: Path, fps: int, duration: float) -> list[float]:
    sample_rate = 16000
    raw = subprocess.check_output(
        [
            "ffmpeg", "-v", "error", "-i", str(audio_path),
            "-ac", "1", "-ar", str(sample_rate), "-f", "s16le", "-",
        ]
    )
    samples = struct.unpack(f"<{len(raw) // 2}h", raw)
    total_frames = max(1, int(math.ceil(duration * fps)))
    spk = sample_rate / fps
    rms_vals = []
    for i in range(total_frames):
        s0 = int(i * spk)
        s1 = min(len(samples), int((i + 1) * spk))
        if s1 <= s0:
            rms_vals.append(0.0)
            continue
        acc = sum(v * v for v in samples[s0:s1])
        rms_vals.append(math.sqrt(acc / (s1 - s0)) / 32768.0)

    # Normalize to 95th percentile so loud peaks don't crush normal speech lip-sync
    nonzero = sorted(v for v in rms_vals if v > 0.005)
    scale = nonzero[int(len(nonzero) * 0.95)] if nonzero else 1.0
    norm = [min(1.0, v / max(scale, 1e-4)) for v in rms_vals]

    # Mild 3-frame smoothing for natural mouth motion
    smooth = []
    for i, v in enumerate(norm):
        prev_v = norm[i - 1] if i > 0 else v
        next_v = norm[i + 1] if i + 1 < len(norm) else v
        smooth.append(round(0.25 * prev_v + 0.5 * v + 0.25 * next_v, 3))
    return smooth


def transcribe_bangla(audio_path: Path, model_name: str) -> list[dict]:
    import whisper

    model = whisper.load_model(model_name)
    res = model.transcribe(str(audio_path), language="bn", word_timestamps=True)
    segments = []
    for seg in res.get("segments", []):
        words = [
            {
                "word": w["word"].strip(),
                "start": round(float(w["start"]), 3),
                "end": round(float(w["end"]), 3),
            }
            for w in seg.get("words", [])
            if w.get("word", "").strip()
        ]
        segments.append(
            {
                "start": round(float(seg["start"]), 3),
                "end": round(float(seg["end"]), 3),
                "text": seg["text"].strip(),
                "words": words,
            }
        )
    return segments


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", required=True, help="Path to user voiceover audio")
    ap.add_argument("--out", required=True, help="Output timeline.json path")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--model", default="base", help="Whisper model size (tiny/base/small/medium)")
    ap.add_argument("--no-whisper", action="store_true", help="Skip Whisper ASR (RMS + duration only)")
    args = ap.parse_args()

    audio_path = Path(args.audio).resolve()
    if not audio_path.exists():
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    duration = probe_duration(audio_path)
    rms = extract_rms_envelope(audio_path, args.fps, duration)
    segments = [] if args.no_whisper else transcribe_bangla(audio_path, args.model)

    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "audio": str(audio_path),
        "duration": round(duration, 3),
        "fps": args.fps,
        "total_frames": len(rms),
        "segments": segments,
        "rms": rms,
    }
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {out_path} ({duration:.2f}s, {len(rms)} frames, {len(segments)} segments)")


if __name__ == "__main__":
    main()
