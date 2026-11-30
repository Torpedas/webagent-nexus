import os
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
FFMPEG = Path(r"C:\Users\Maxim\ffmpeg\bin\ffmpeg.exe")
if not FFMPEG.exists():
    FFMPEG = Path("ffmpeg")

W, H = 1920, 1080


def load_font(size: int, bold: bool = False, mono: bool = False):
    if mono:
        candidates = [
            r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf",
            r"C:\Windows\Fonts\courbd.ttf" if bold else r"C:\Windows\Fonts\cour.ttf",
        ]
    else:
        candidates = [
            r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
            r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
        ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_badge(draw, x, y, text, bg=(16, 185, 129), fg=(2, 6, 23)):
    font = load_font(24, bold=True, mono=True)
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.rounded_rectangle([x, y, x + tw + 30, y + th + 16], radius=14, fill=bg)
    draw.text((x + 15, y + 6), text, fill=fg, font=font)
    return x + tw + 44


def make_title_slide(out_path: Path):
    img = Image.new("RGB", (W, H), (2, 6, 23))
    draw = ImageDraw.Draw(img)
    for gx in range(0, W, 64):
        draw.line([(gx, 0), (gx, H)], fill=(15, 23, 42), width=1)
    for gy in range(0, H, 64):
        draw.line([(0, gy), (W, gy)], fill=(15, 23, 42), width=1)

    draw.rounded_rectangle([90, 90, W - 90, H - 90], radius=28, fill=(15, 23, 42), outline=(16, 185, 129), width=3)

    x = 150
    x = draw_badge(draw, x, 165, "OPEN AGENTIC WEB CHALLENGE", bg=(16, 185, 129), fg=(2, 6, 23))
    x = draw_badge(draw, x, 165, "WEBMCP + WRAW v1", bg=(34, 211, 238), fg=(2, 6, 23))
    draw_badge(draw, x, 165, "ZERO-BACKEND BROWSER MESH", bg=(30, 41, 59), fg=(226, 232, 240))

    draw.text((150, 265), "WebAgentNexus", fill=(248, 250, 252), font=load_font(104, bold=True))
    draw.text(
        (150, 395),
        "In-Browser Multi-Agent Runtime, WebMCP Discovery\n& Zero-Trust Cross-Site Protocol Mesh",
        fill=(52, 211, 153),
        font=load_font(42, bold=True),
    )

    bullets = [
        "• Declarative discovery via agent-manifest.json, agent-network.json & <link> tags",
        "• Zero-backend ES module runtime (scout -> synthesizer -> verifier) executing in browser",
        "• Cross-origin window.postMessage discovery bridge & HTTP manifest probe",
        "• Client-side BYOK LLM gateway (Gemini / OpenAI) + deterministic zero-key test mode",
    ]
    y = 570
    for b in bullets:
        draw.text((150, y), b, fill=(226, 232, 240), font=load_font(29))
        y += 66

    draw.text(
        (150, 885),
        "github.com/Torpedas/webagent-nexus   |   torpedas.github.io/webagent-nexus/",
        fill=(34, 211, 238),
        font=load_font(30, bold=True, mono=True),
    )
    img.save(out_path)


def make_screenshot_slide(shot_path: Path, tag: str, title: str, subtitle: str, out_path: Path):
    img = Image.new("RGB", (W, H), (2, 6, 23))
    draw = ImageDraw.Draw(img)

    next_x = draw_badge(draw, 64, 34, tag, bg=(16, 185, 129), fg=(2, 6, 23))
    draw.text((next_x + 12, 34), title, fill=(248, 250, 252), font=load_font(38, bold=True))
    draw.text((64, 96), subtitle, fill=(148, 163, 184), font=load_font(24))

    shot = Image.open(shot_path).convert("RGB")
    target_w, target_h = 1792, 910
    shot.thumbnail((target_w, target_h), Image.Resampling.LANCZOS)
    ox = (W - shot.width) // 2
    oy = 142 + (target_h - shot.height) // 2
    draw.rounded_rectangle([ox - 4, oy - 4, ox + shot.width + 4, oy + shot.height + 4], radius=16, outline=(16, 185, 129), width=3)
    img.paste(shot, (ox, oy))
    img.save(out_path)


def make_closing_slide(out_path: Path):
    img = Image.new("RGB", (W, H), (2, 6, 23))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([120, 140, W - 120, H - 140], radius=28, fill=(15, 23, 42), outline=(34, 211, 238), width=3)
    draw_badge(draw, 190, 210, "OPEN SOURCE MIT LICENSE", bg=(34, 211, 238), fg=(2, 6, 23))
    draw.text((190, 300), "WebAgentNexus — Open Agentic Web Node", fill=(248, 250, 252), font=load_font(56, bold=True))
    draw.text(
        (190, 415),
        "• Live Studio:        torpedas.github.io/webagent-nexus/\n"
        "• Manifest URL:       torpedas.github.io/webagent-nexus/agent-network.json\n"
        "• ES Module Runtime:  torpedas.github.io/webagent-nexus/runtime/agent-runtime.js\n"
        "• GitHub Repo:        github.com/Torpedas/webagent-nexus",
        fill=(203, 213, 225),
        font=load_font(33),
    )
    draw.text((190, 760), "Built for Cognizant, MIT Media Lab NANDA & Mozilla Open Agentic Web Challenge.", fill=(52, 211, 153), font=load_font(32, bold=True))
    img.save(out_path)


def main():
    scenes = [
        ("title", 10.0),
        ("console", 18.0),
        ("graph", 14.0),
        ("manifest", 14.0),
        ("gateway", 12.0),
        ("closing", 10.0),
    ]

    with tempfile.TemporaryDirectory(prefix="nexus_vid_") as td:
        tmp = Path(td)
        slides = {
            "title": tmp / "01_title.png",
            "console": tmp / "02_console.png",
            "graph": tmp / "03_graph.png",
            "manifest": tmp / "04_manifest.png",
            "gateway": tmp / "05_gateway.png",
            "closing": tmp / "06_closing.png",
        }
        make_title_slide(slides["title"])
        make_screenshot_slide(
            DOCS / "nexus-console.png",
            "LIVE EXECUTION",
            "Autonomous Browser Pipeline & Live Agent Message Bus",
            "Scout -> Synthesizer -> Policy Verifier executing in browser with 98.5% verified consensus",
            slides["console"],
        )
        make_screenshot_slide(
            DOCS / "nexus-graph.png",
            "MESH TOPOLOGY",
            "Multi-Agent Graph & Cross-Origin postMessage Transport",
            "Interconnected WebMCP roles exchanging structured payloads via window.postMessage + HTTP GET JSON",
            slides["graph"],
        )
        make_screenshot_slide(
            DOCS / "nexus-manifest.png",
            "SPEC ARTIFACTS",
            "Declarative agent-manifest.json, agent-network.json & ES Runtime",
            "Publicly discoverable <link> headers, WebMCP tool schemas, and standalone browser runtime JS module",
            slides["manifest"],
        )
        make_screenshot_slide(
            DOCS / "nexus-gateway.png",
            "CLIENT BYOK",
            "Bring-Your-Own-Key LLM Gateway & Zero-Key Test Mode",
            "Instant deterministic runtime for judges plus in-memory direct Gemini / OpenAI browser calls",
            slides["gateway"],
        )
        make_closing_slide(slides["closing"])

        segment_files = []
        total_sec = 0.0
        for idx, (key, dur) in enumerate(scenes, start=1):
            seg_mp4 = tmp / f"seg_{idx:02d}.mp4"
            total_sec += dur
            subprocess.run(
                [
                    str(FFMPEG),
                    "-y",
                    "-loop", "1",
                    "-i", str(slides[key]),
                    "-f", "lavfi",
                    "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
                    "-c:v", "libx264",
                    "-tune", "stillimage",
                    "-preset", "veryfast",
                    "-pix_fmt", "yuv420p",
                    "-r", "30",
                    "-c:a", "aac",
                    "-b:a", "128k",
                    "-t", f"{dur:.2f}",
                    "-shortest",
                    str(seg_mp4),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            segment_files.append(seg_mp4)
            print(f"Rendered segment {idx}/{len(scenes)} ({key}): {dur:.1f}s")

        concat_txt = tmp / "concat.txt"
        concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in segment_files), encoding="utf-8")
        out_mp4 = DOCS / "webagent-nexus-demo.mp4"
        subprocess.run(
            [
                str(FFMPEG),
                "-y",
                "-f", "concat",
                "-safe", "0",
                "-i", str(concat_txt),
                "-c", "copy",
                "-movflags", "+faststart",
                str(out_mp4),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        size_mb = out_mp4.stat().st_size / (1024 * 1024)
        print(f"DONE: {out_mp4} ({size_mb:.2f} MB, {total_sec:.1f}s — strictly under 120s!)")


if __name__ == "__main__":
    main()
