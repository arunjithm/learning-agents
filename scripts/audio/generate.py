"""Step 2 of audio generation: narration scripts -> public/audio/<slug>.mp3 + <slug>.json.

Uses Kokoro (Apache-2.0, https://huggingface.co/hexgrad/Kokoro-82M) through kokoro-onnx.
Only lessons whose narration hash changed are regenerated.

  python scripts/audio/generate.py --stale          # print stale slugs as JSON
  python scripts/audio/generate.py                  # regenerate every stale lesson
  python scripts/audio/generate.py --only slug-a    # regenerate one lesson
"""
import argparse
import json
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path.cwd()
BUILD = ROOT / ".audio-build"
OUT = ROOT / "public" / "audio"
MODELS = BUILD / "models"
VOICE = json.loads((ROOT / "scripts" / "audio" / "voice.json").read_text())
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL_FILES = ["kokoro-v1.0.onnx", "voices-v1.0.bin"]
SECTION_GAP = 0.9  # seconds of silence between sections


def scripts():
    return sorted((json.loads(p.read_text()) for p in BUILD.glob("*.json")), key=lambda s: s["number"])


def is_stale(s):
    meta, mp3 = OUT / f"{s['slug']}.json", OUT / f"{s['slug']}.mp3"
    if not meta.exists() or not mp3.exists():
        return True
    return json.loads(meta.read_text()).get("hash") != s["hash"]


def load_model():
    from kokoro_onnx import Kokoro

    MODELS.mkdir(parents=True, exist_ok=True)
    for f in MODEL_FILES:
        if not (MODELS / f).exists():
            print(f"downloading {f}", flush=True)
            urllib.request.urlretrieve(RELEASE + f, MODELS / f)
    return Kokoro(str(MODELS / MODEL_FILES[0]), str(MODELS / MODEL_FILES[1]))


def generate(kokoro, s):
    chunks, sections, t, sr = [], [], 0.0, 24000
    for sec in s["sections"]:
        audio, sr = kokoro.create(sec["text"], voice=VOICE["name"], speed=VOICE["speed"], lang=VOICE["lang"])
        sections.append({"id": sec["id"], "title": sec["title"], "start": round(t, 2)})
        gap = np.zeros(int(SECTION_GAP * sr), dtype=audio.dtype)
        chunks += [audio, gap]
        t += (len(audio) + len(gap)) / sr
        print(f"  {sec['id']}: {len(audio) / sr:.0f}s", flush=True)
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, np.concatenate(chunks), sr)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-ac", "1", "-b:a", VOICE["bitrate"],
             "-metadata", f"title=Lesson {s['number']}", str(OUT / f"{s['slug']}.mp3")],
            check=True,
        )
    meta = {"hash": s["hash"], "voice": VOICE["name"], "duration": round(t, 1), "sections": sections}
    (OUT / f"{s['slug']}.json").write_text(json.dumps(meta, indent=2) + "\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stale", action="store_true", help="print stale slugs as a JSON list and exit")
    ap.add_argument("--only", nargs="*", help="slugs to regenerate (default: all stale)")
    a = ap.parse_args()
    all_scripts = scripts()
    if not all_scripts:
        sys.exit("No narration scripts. Run: node scripts/audio/build-scripts.mjs")
    if a.stale:
        print(json.dumps([s["slug"] for s in all_scripts if is_stale(s)]))
        return
    todo = [s for s in all_scripts if s["slug"] in a.only] if a.only else [s for s in all_scripts if is_stale(s)]
    if not todo:
        print("All lesson audio is up to date.")
        return
    kokoro = load_model()
    for s in todo:
        print(f"Lesson {s['number']}: {s['slug']}", flush=True)
        generate(kokoro, s)


if __name__ == "__main__":
    main()
