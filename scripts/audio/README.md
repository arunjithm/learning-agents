# Lesson audio

Every lesson has a narrated MP3 in `public/audio/`, made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open-source (Apache-2.0) text-to-speech model. No API keys and no per-use cost.

**It updates itself.** When a lesson changes on `main`, the *Lesson audio* GitHub Action rebuilds the narration scripts, regenerates audio only for lessons whose script changed, and commits the new files. Vercel then redeploys.

How the text becomes narration (`lib/narration.ts`, plain code, no AI):
- code blocks become "There's a code example here; you can read it on the page"
- diagrams read their caption; tables are read row by row
- callouts read their title, then their text
- quizzes read each question, the options, then the answer and explanation
- each `##` heading starts a new section, so the player can jump to it

Run locally (needs Node 22, Python 3.10+ and ffmpeg):

```bash
pip install --only-binary :all: --require-hashes -r scripts/audio/requirements.lock
node scripts/audio/build-scripts.mjs      # MDX -> .audio-build/<slug>.json
python scripts/audio/generate.py          # regenerate stale lessons only
python scripts/audio/generate.py --only orchestration
```

Change the voice or speed in `scripts/audio/voice.json`; all lessons regenerate on the next run.
