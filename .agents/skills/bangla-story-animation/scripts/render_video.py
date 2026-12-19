"""Deterministic multi-core HTML/SVG renderer -> keyframe previews or H.264 MP4 muxed with voiceover."""
import argparse
import concurrent.futures
import json
import os
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

PRESET_SIZES = {
    "parchment-drama": (1080, 1920),
    "moner-uthon": (1080, 1350),
    "growth-logic": (1920, 1080),
}


def launch_browser(p):
    for channel in ("chrome", "msedge", None):
        try:
            return p.chromium.launch(channel=channel) if channel else p.chromium.launch()
        except Exception:
            continue
    raise RuntimeError("Could not launch Chromium/Chrome/Edge via Playwright.")


def render_chunk(job):
    """Render a contiguous slice of frames in its own Chromium process -> chunk MP4."""
    idx, start_f, end_f, html_uri, w, h, fps, rms_slice, chunk_mp4 = job
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        page.goto(html_uri, wait_until="networkidle")
        page.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")

        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-r", str(fps), "-i", "-",
            "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
            "-x264-params", "repeat-headers=1", "-threads", "2",
            "-f", "mpegts", str(chunk_mp4),
        ]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        try:
            for offset, frame in enumerate(range(start_f, end_f)):
                t = frame / fps
                rms = rms_slice[offset] if offset < len(rms_slice) else 0.0
                page.evaluate("([t, r]) => window.renderFrame(t, r)", [t, rms])
                proc.stdin.write(page.screenshot(type="jpeg", quality=94))
        finally:
            proc.stdin.close()
            ret = proc.wait()
            browser.close()
        if ret != 0:
            raise RuntimeError(f"Chunk {idx} ffmpeg exited with code {ret}")
    return idx, str(chunk_mp4), end_f - start_f


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", required=True, help="Path to animation.html")
    ap.add_argument("--timeline", required=True, help="Path to timeline.json")
    ap.add_argument("--preset", default="parchment-drama", choices=list(PRESET_SIZES))
    ap.add_argument("--width", type=int, default=0)
    ap.add_argument("--height", type=int, default=0)
    ap.add_argument("--workers", type=int, default=0, help="Parallel Chromium workers (default: auto from CPU cores)")
    ap.add_argument("--preview", help="Directory to save 6 keyframe PNG previews (skips full MP4 render)")
    ap.add_argument("--audio", help="Voiceover audio path to mux into MP4 (defaults to timeline.audio)")
    ap.add_argument("--sfx", help="Optional JSON list of {file, at, volume} SFX cues from .agents/Extra Asseets/SFX/")
    ap.add_argument("--sfx-dir", default=".agents/Extra Asseets/SFX", help="Directory containing SFX mp3 files")
    ap.add_argument("--bgm", help="Optional subtle background music bed (auto-ducked underneath voiceover)")
    ap.add_argument("--bgm-volume", type=float, default=0.16, help="Base BGM volume before voiceover sidechain ducking")
    ap.add_argument("--out", help="Output MP4 file path")
    args = ap.parse_args()

    html_path = Path(args.html).resolve()
    html_uri = html_path.as_uri()
    timeline = json.loads(Path(args.timeline).read_text(encoding="utf-8-sig"))
    fps = int(timeline["fps"])
    rms_list = timeline["rms"]
    total_frames = int(timeline["total_frames"])

    w, h = PRESET_SIZES[args.preset]
    if args.width:
        w = args.width
    if args.height:
        h = args.height

    if args.preview:
        preview_dir = Path(args.preview).resolve()
        preview_dir.mkdir(parents=True, exist_ok=True)
        with sync_playwright() as p:
            browser = launch_browser(p)
            page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
            page.goto(html_uri, wait_until="networkidle")
            page.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
            count = min(6, total_frames)
            indices = [int(i * (total_frames - 1) / max(1, count - 1)) for i in range(count)]
            for idx, frame in enumerate(indices, 1):
                t = frame / fps
                rms = rms_list[frame] if frame < len(rms_list) else 0.0
                page.evaluate("([t, r]) => window.renderFrame(t, r)", [t, rms])
                out_png = preview_dir / f"keyframe_{idx:02d}_{t:.2f}s.png"
                page.screenshot(path=str(out_png), type="png")
                print(f"Preview saved: {out_png}")
            browser.close()
        return

    if not args.out:
        raise ValueError("Provide either --preview <dir> or --out <video.mp4>")

    t0 = time.time()
    cpus = os.cpu_count() or 4
    workers = args.workers or min(max(2, cpus // 2), 8)
    workers = max(1, min(workers, total_frames))

    audio_path = Path(args.audio or timeline["audio"]).resolve()
    out_mp4 = Path(args.out).resolve()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    tmp_dir = Path(tempfile.mkdtemp(prefix="bangla_render_"))
    try:
        jobs = []
        chunk_size = (total_frames + workers - 1) // workers
        for idx in range(workers):
            start_f = idx * chunk_size
            end_f = min(total_frames, start_f + chunk_size)
            if start_f >= end_f:
                break
            chunk_mp4 = tmp_dir / f"chunk_{idx:02d}.ts"
            jobs.append((idx, start_f, end_f, html_uri, w, h, fps, rms_list[start_f:end_f], str(chunk_mp4)))

        print(f"Rendering {total_frames} frames across {len(jobs)} parallel Chromium workers ({cpus} CPU threads)...", flush=True)
        results = {}
        with concurrent.futures.ProcessPoolExecutor(max_workers=len(jobs)) as ex:
            for idx, cpath, nframes in ex.map(render_chunk, jobs):
                results[idx] = cpath
                print(f"Worker {idx + 1}/{len(jobs)} finished ({nframes} frames)", flush=True)

        concat_file = tmp_dir / "concat.txt"
        concat_lines = [f"file '{results[i].replace(chr(92), '/')}'" for i in sorted(results)]
        concat_file.write_text("\n".join(concat_lines), encoding="utf-8")

        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_file),
            "-i", str(audio_path),
        ]

        sfx_cues = json.loads(Path(args.sfx).read_text(encoding="utf-8-sig")) if args.sfx else []
        bgm_path = Path(args.bgm).resolve() if args.bgm else None
        if sfx_cues or bgm_path:
            sfx_dir = Path(args.sfx_dir).resolve()
            next_in = 2
            filters = []
            mix_labels = []
            if bgm_path:
                if not bgm_path.exists():
                    raise FileNotFoundError(f"BGM file not found: {bgm_path}")
                cmd += ["-stream_loop", "-1", "-i", str(bgm_path)]
                bgm_idx = next_in
                next_in += 1
                filters.append("[1:a]asplit=2[vo_main][vo_sc]")
                filters.append(f"[{bgm_idx}:a]volume={args.bgm_volume:.3f}[bgm_raw]")
                # Auto-duck BGM cleanly by ~10dB whenever voiceover speaks, smooth 50ms attack / 450ms release
                filters.append("[bgm_raw][vo_sc]sidechaincompress=threshold=0.025:ratio=6:attack=50:release=450:makeup=1[bgm_duck]")
                mix_labels += ["[vo_main]", "[bgm_duck]"]
            else:
                filters.append("[1:a]volume=1.0[vo_main]")
                mix_labels.append("[vo_main]")
            for idx, cue in enumerate(sfx_cues):
                sfx_file = Path(cue["file"])
                if not sfx_file.is_absolute():
                    sfx_file = sfx_dir / sfx_file
                if not sfx_file.exists():
                    raise FileNotFoundError(f"SFX file not found: {sfx_file}")
                cmd += ["-i", str(sfx_file)]
                in_idx = next_in
                next_in += 1
                delay_ms = max(0, int(round(float(cue.get("at", cue.get("time", 0))) * 1000)))
                vol = float(cue.get("volume", 0.3))
                label = f"s{idx}"
                chain = []
                if cue.get("duration"):
                    d = max(0.1, float(cue["duration"]))
                    fd = min(0.45, d * 0.2)
                    chain.append(f"atrim=0:{d:.3f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d={fd:.2f},afade=t=out:st={max(0.0, d - fd):.2f}:d={fd:.2f}")
                chain.append(f"adelay={delay_ms}|{delay_ms},volume={vol}")
                filters.append(f"[{in_idx}:a]{','.join(chain)}[{label}]")
                mix_labels.append(f"[{label}]")
            filters.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0[aout]")
            cmd += ["-filter_complex", ";".join(filters), "-map", "0:v", "-map", "[aout]"]

        cmd += [
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", "-shortest",
            str(out_mp4),
        ]
        subprocess.run(cmd, check=True)
        elapsed = time.time() - t0
        print(f"Final video saved: {out_mp4} in {elapsed:.1f}s ({total_frames / max(elapsed, 0.1):.1f} fps)")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
