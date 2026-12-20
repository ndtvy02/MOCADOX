#!/usr/bin/env python3
"""MOCADOX V3.5 — Automated 9:16 YouTube Shorts Funnel Generator.

Extracts 3 high-retention 45-60s vertical Shorts (1080x1920, 30fps, H.264/AAC)
from any 16:9 MOCADOX master MP4 + Vietnamese SRT, adding:
  - Dramatic dark-teal branded framing + blurred vertical motion fill
  - Crisp top Hook Header (rendered via Node @napi-rs/canvas with Be Vietnam Pro)
  - Pixel-perfect burned Vietnamese captions rendered via @napi-rs/canvas (zero libass dependency!)
  - Bottom CTA funnel pointing viewers to the full episode on MOCADOX
"""
import argparse
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

PLUGIN_ROOT = Path(__file__).resolve().parents[3]
FFMPEG = str(PLUGIN_ROOT / "bundle/node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg")
NODE = "/usr/local/bin/node"
CANVAS_MOD = str(PLUGIN_ROOT / "bundle/node_modules/@napi-rs/canvas")


def parse_srt_time(ts: str) -> float:
    h, m, s_ms = ts.strip().split(":")
    s, ms = s_ms.replace(".", ",").split(",")
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0


def extract_cues(srt_path: str, start_s: float, end_s: float):
    raw = Path(srt_path).read_text(encoding="utf-8")
    blocks = re.split(r"\r?\n\r?\n+", raw.strip())
    cues = []
    for blk in blocks:
        lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        t0_s, t1_s = [parse_srt_time(p) for p in lines[1].split("-->")]
        if t1_s <= start_s or t0_s >= end_s:
            continue
        s0 = max(0.0, t0_s - start_s)
        s1 = min(end_s - start_s, t1_s - start_s)
        if s1 - s0 < 0.08:
            continue
        cues.append({"start": s0, "end": s1, "lines": lines[2:]})
    return cues


def render_assets_via_node(hook_lines, cta_text, cues, dur_s, font_dir, work_dir):
    """Renders static top/bottom overlay PNG + crisp per-cue caption PNGs + concat list in one fast Node call."""
    payload = {
        "hook_lines": hook_lines,
        "cta_text": cta_text,
        "cues": cues,
        "dur_s": dur_s,
        "font_dir": font_dir,
        "work_dir": work_dir,
    }
    payload_path = os.path.join(work_dir, "payload.json")
    Path(payload_path).write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")

    js = f"""
const fs = require('fs');
const path = require('path');
const {{ createCanvas, GlobalFonts }} = require({json.dumps(CANVAS_MOD)});
const cfg = JSON.parse(fs.readFileSync({json.dumps(payload_path)}, 'utf8'));

const eb = path.join(cfg.font_dir, 'BeVietnamPro-ExtraBold.ttf');
const bd = path.join(cfg.font_dir, 'BeVietnamPro-Bold.ttf');
if (fs.existsSync(eb)) GlobalFonts.registerFromPath(eb, 'BeVietnamExtraBold');
if (fs.existsSync(bd)) GlobalFonts.registerFromPath(bd, 'BeVietnamBold');
const famEB = GlobalFonts.has('BeVietnamExtraBold') ? 'BeVietnamExtraBold' : 'Arial Black';
const famBD = GlobalFonts.has('BeVietnamBold') ? 'BeVietnamBold' : 'Arial';

// 1. Static branded frame overlay (1080x1920)
{{
  const W = 1080, H = 1920;
  const cv = createCanvas(W, H);
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  const tg = ctx.createLinearGradient(0, 0, 0, 515);
  tg.addColorStop(0, 'rgba(10, 26, 34, 0.96)');
  tg.addColorStop(0.78, 'rgba(14, 38, 48, 0.88)');
  tg.addColorStop(1, 'rgba(14, 38, 48, 0)');
  ctx.fillStyle = tg;
  ctx.fillRect(0, 0, W, 515);

  const bg = ctx.createLinearGradient(0, 1235, 0, H);
  bg.addColorStop(0, 'rgba(10, 26, 34, 0)');
  bg.addColorStop(0.24, 'rgba(12, 30, 38, 0.90)');
  bg.addColorStop(1, 'rgba(8, 20, 26, 0.98)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 1235, W, H - 1235);

  // Crisp gold borders framing central 1080x720 active video viewport
  ctx.strokeStyle = '#FFCD51'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 512); ctx.lineTo(W, 512); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 1238); ctx.lineTo(W, 1238); ctx.stroke();

  // Top-center MOCADOX pill
  ctx.fillStyle = '#195D54'; ctx.strokeStyle = '#FFCD51'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(W/2 - 115, 148, 230, 48, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF3D8'; ctx.font = `800 26px "${{famEB}}"`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('MOCADOX', W/2, 173);

  // Giant free-floating 2-line Hook Headline
  const colors = ['#FFFDF5', '#FFCD51'];
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  cfg.hook_lines.forEach((txt, i) => {{
    let sz = i === 0 ? 68 : 78;
    ctx.font = `800 ${{sz}}px "${{famEB}}"`;
    while (ctx.measureText(txt).width > 940 && sz > 38) {{
      sz -= 2; ctx.font = `800 ${{sz}}px "${{famEB}}"`;
    }}
    const y = cfg.hook_lines.length === 1 ? 330 : 280 + i * 94;
    ctx.strokeStyle = '#0B161C'; ctx.lineWidth = 14;
    ctx.strokeText(txt, W/2 + 4, y + 6);
    ctx.strokeStyle = '#23171D'; ctx.lineWidth = 11;
    ctx.strokeText(txt, W/2, y);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillText(txt, W/2, y);
  }});

  // Bottom CTA funnel pill safely above YouTube Shorts UI bar
  ctx.fillStyle = 'rgba(25, 93, 84, 0.92)';
  ctx.strokeStyle = '#FFCD51'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(120, 1618, 840, 62, 31); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF3D8'; ctx.font = `700 28px "${{famBD}}"`;
  ctx.fillText(cfg.cta_text, W/2, 1650);

  fs.writeFileSync(path.join(cfg.work_dir, 'overlay.png'), cv.toBuffer('image/png'));
}}

// 2. Crisp per-cue caption PNGs (1080x260) + FFmpeg concat demuxer list
const CW = 1080, CH = 260;
const blankPath = path.join(cfg.work_dir, 'sub_blank.png');
{{
  const cv = createCanvas(CW, CH);
  fs.writeFileSync(blankPath, cv.toBuffer('image/png'));
}}

function drawCuePng(lines, outFile) {{
  const cv = createCanvas(CW, CH);
  const ctx = cv.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  let sz = 52;
  ctx.font = `800 ${{sz}}px "${{famEB}}"`;
  for (const ln of lines) {{
    while (ctx.measureText(ln).width > 930 && sz > 32) {{
      sz -= 2; ctx.font = `800 ${{sz}}px "${{famEB}}"`;
    }}
  }}
  const lineH = sz * 1.28;
  const totalH = lines.length * lineH;
  const startY = CH / 2 - totalH / 2 + lineH / 2;

  // Subtle dark readable pill backdrop behind active caption
  let maxW = 0;
  for (const ln of lines) maxW = Math.max(maxW, ctx.measureText(ln).width);
  const padX = 34, padY = 18;
  const bx = (CW - maxW) / 2 - padX;
  const by = CH / 2 - totalH / 2 - padY;
  ctx.fillStyle = 'rgba(11, 24, 32, 0.72)';
  ctx.beginPath(); ctx.roundRect(bx, by, maxW + padX * 2, totalH + padY * 2, 18); ctx.fill();

  lines.forEach((ln, idx) => {{
    const y = startY + idx * lineH;
    ctx.strokeStyle = '#181316'; ctx.lineWidth = 10;
    ctx.strokeText(ln, CW / 2, y);
    ctx.fillStyle = idx === 0 ? '#FFFDF8' : '#FFCD51';
    ctx.fillText(ln, CW / 2, y);
  }});
  fs.writeFileSync(outFile, cv.toBuffer('image/png'));
}}

const concatLines = ['ffconcat version 1.0'];
let cursor = 0;
let lastImg = blankPath;
cfg.cues.forEach((cue, i) => {{
  const s = Math.max(cursor, cue.start);
  const e = Math.min(cfg.dur_s, cue.end);
  if (s - cursor > 0.015) {{
    concatLines.push(`file '${{blankPath}}'`);
    concatLines.push(`duration ${{(s - cursor).toFixed(4)}}`);
  }}
  if (e - s > 0.04) {{
    const p = path.join(cfg.work_dir, `sub_${{String(i).padStart(3, '0')}}.png`);
    drawCuePng(cue.lines, p);
    concatLines.push(`file '${{p}}'`);
    concatLines.push(`duration ${{(e - s).toFixed(4)}}`);
    lastImg = p;
    cursor = e;
  }}
}});
if (cfg.dur_s - cursor > 0.015) {{
  concatLines.push(`file '${{blankPath}}'`);
  concatLines.push(`duration ${{(cfg.dur_s - cursor).toFixed(4)}}`);
  lastImg = blankPath;
}}
// FFmpeg concat demuxer requires final file repeated without duration
concatLines.push(`file '${{lastImg}}'`);
fs.writeFileSync(path.join(cfg.work_dir, 'subs.ffconcat'), concatLines.join('\\n') + '\\n');
"""
    subprocess.run([NODE, "-e", js], check=True)


def build_short(input_mp4: str, srt_path: str, font_dir: str, clip: dict, out_dir: Path):
    start_s = float(clip["start"])
    end_s = float(clip["end"])
    dur_s = round(end_s - start_s, 3)
    out_mp4 = out_dir / clip["filename"]
    hook_lines = clip["hook_lines"]
    cta_text = clip.get("cta", "Xem tập đầy đủ trên kênh MOCADOX ↑")

    with tempfile.TemporaryDirectory(prefix="mocadox_short_") as td:
        cues = extract_cues(srt_path, start_s, end_s)
        render_assets_via_node(hook_lines, cta_text, cues, dur_s, font_dir, td)
        overlay_png = os.path.join(td, "overlay.png")
        subs_concat = os.path.join(td, "subs.ffconcat")

        fc = (
            "[0:v]split=2[bg][fg];"
            "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
            "boxblur=24:4,eq=brightness=-0.22:saturation=0.85[bg_blur];"
            "[fg]scale=-2:720,crop=1080:720:(iw-1080)/2:0[fg_mid];"
            "[bg_blur][fg_mid]overlay=0:515[comp1];"
            "[comp1][1:v]overlay=0:0[comp2];"
            "[2:v]fps=30,format=rgba[subs];"
            "[comp2][subs]overlay=0:1295:shortest=1[vout]"
        )
        cmd = [
            FFMPEG, "-y",
            "-ss", f"{start_s:.3f}",
            "-t", f"{dur_s:.3f}",
            "-i", input_mp4,
            "-i", overlay_png,
            "-f", "concat", "-safe", "0", "-i", subs_concat,
            "-filter_complex", fc,
            "-map", "[vout]",
            "-map", "0:a",
            "-r", "30",
            "-t", f"{dur_s:.3f}",
            "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "19", "-preset", "medium",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-movflags", "+faststart",
            str(out_mp4),
        ]
        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"FFmpeg failed on {out_mp4.name}:\n{res.stderr[-1200:]}")
        sz_mb = out_mp4.stat().st_size / (1024 * 1024)
        print(f"[Shorts 9:16] Built {out_mp4.name} ({dur_s:.1f}s, {len(cues)} cues, {sz_mb:.2f} MB)")
        return out_mp4


def main():
    ap = argparse.ArgumentParser(description="MOCADOX V3.5 — Build 3 vertical 9:16 Shorts from a 16:9 episode master")
    ap.add_argument("--input", required=True, help="Path to 16:9 master MP4")
    ap.add_argument("--srt", required=True, help="Path to Vietnamese SRT file")
    ap.add_argument("--config", required=True, help="Path to JSON clips config")
    ap.add_argument("--outdir", required=True, help="Output directory for Shorts MP4s")
    ap.add_argument("--fontdir", default=str(Path(__file__).resolve().parents[1] / "assets/fonts"))
    args = ap.parse_args()

    out_dir = Path(args.outdir)
    out_dir.mkdir(parents=True, exist_ok=True)
    clips = json.loads(Path(args.config).read_text(encoding="utf-8"))
    for clip in clips:
        build_short(args.input, args.srt, args.fontdir, clip, out_dir)


if __name__ == "__main__":
    main()
