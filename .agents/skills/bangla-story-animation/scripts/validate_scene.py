"""Full-timeline SVG validator + labeled contact-sheet builder for pre-render visual QA."""
import argparse
import io
import json
from pathlib import Path
from PIL import Image, ImageDraw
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
    raise RuntimeError("Could not launch Chrome/Edge/Chromium.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", required=True)
    ap.add_argument("--timeline", required=True)
    ap.add_argument("--preset", default="parchment-drama", choices=list(PRESET_SIZES))
    ap.add_argument("--samples", type=int, default=24, help="Number of frames sampled across the timeline")
    ap.add_argument("--times", help="Optional comma-separated explicit timestamps in seconds")
    ap.add_argument("--out-dir", required=True, help="Directory for labeled contact sheet PNGs")
    args = ap.parse_args()

    html_uri = Path(args.html).resolve().as_uri()
    tl = json.loads(Path(args.timeline).read_text(encoding="utf-8-sig"))
    fps = int(tl["fps"])
    rms_list = tl["rms"]
    dur = float(tl["duration"])
    w, h = PRESET_SIZES[args.preset]

    if args.times:
        times = [float(x.strip()) for x in args.times.split(",") if x.strip()]
    else:
        n = max(4, args.samples)
        times = [round(i * max(0.1, dur - 0.3) / (n - 1), 2) for i in range(n)]

    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    errors = []
    thumbs = []
    thumb_w = 360
    thumb_h = int(thumb_w * h / w)

    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        page.on("pageerror", lambda err: errors.append(f"PageError: {err}"))
        page.goto(html_uri, wait_until="networkidle")
        page.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")

        for idx, t in enumerate(times):
            frame = min(len(rms_list) - 1, max(0, int(round(t * fps))))
            rms = rms_list[frame] if rms_list else 0.0
            page.evaluate("([t, r]) => window.renderFrame(t, r)", [t, rms])
            bad = page.evaluate("""() => {
                const svg = document.querySelector('svg');
                if (!svg) return 'Missing <svg>';
                const s = svg.outerHTML;
                if (s.includes('NaN')) return 'NaN in SVG';
                if (s.includes('undefined')) return 'undefined in SVG';
                if (s.includes('Infinity')) return 'Infinity in SVG';
                const doc = new DOMParser().parseFromString(s, 'image/svg+xml');
                if (doc.querySelector('parsererror')) return 'XML parse error';
                return '';
            }""")
            if bad:
                errors.append(f"t={t:.2f}s: {bad}")
            png = page.screenshot(type="png")
            im = Image.open(io.BytesIO(png)).resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
            # Draw clean timestamp ribbon at top-left of tile
            draw = ImageDraw.Draw(im)
            draw.rectangle([0, 0, 150, 28], fill=(20, 18, 16))
            draw.text((8, 6), f"#{idx + 1:02d}  t={t:.2f}s", fill=(255, 224, 130))
            thumbs.append(im)
        browser.close()

    # Pack into 4x3 contact sheets (12 scenes per sheet -> super crisp to visually audit!)
    cols, rows = 4, 3
    per_sheet = cols * rows
    pad = 12
    sheet_paths = []
    for s_idx in range(0, len(thumbs), per_sheet):
        batch = thumbs[s_idx:s_idx + per_sheet]
        sheet = Image.new("RGB", (cols * thumb_w + (cols + 1) * pad, rows * thumb_h + (rows + 1) * pad), (24, 22, 20))
        for j, im in enumerate(batch):
            r, c = divmod(j, cols)
            sheet.paste(im, (pad + c * (thumb_w + pad), pad + r * (thumb_h + pad)))
        sp = out_dir / f"sheet_{(s_idx // per_sheet) + 1:02d}.png"
        sheet.save(sp)
        sheet_paths.append(sp)
        print(f"Contact sheet saved: {sp}")

    if errors:
        print("VALIDATION ERRORS:")
        for e in errors:
            print("  -", e)
        raise SystemExit(1)
    print(f"VALIDATION PASSED: {len(times)} frames checked across {len(sheet_paths)} contact sheet(s), 0 SVG/JS errors.")


if __name__ == "__main__":
    main()
