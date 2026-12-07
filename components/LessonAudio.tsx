"use client";
// "Listen" player for a lesson. Plays the pre-generated MP3 (public/audio/<slug>.mp3).
// If a lesson has no MP3 yet, it falls back to the browser's own voice (Web Speech API).
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { setDone } from "@/lib/progress";

export type AudioSection = { id: string; title: string; start: number };
export type SpeechSection = { id: string; title: string; text: string };

type Props = {
  slug: string;
  lesson: number;
  title: string;
  src?: string;
  duration?: number;
  sections: AudioSection[];
  speech?: SpeechSection[]; // only for lessons without an MP3
};

const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2];
const RATE_KEY = "la-audio-rate";
const posKey = (slug: string) => `la-audio-pos-${slug}`;

const fmt = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

function readNumber(key: string, fallback: number) {
  try {
    const v = Number(localStorage.getItem(key));
    return Number.isFinite(v) && v > 0 ? v : fallback;
  } catch {
    return fallback;
  }
}

function writeValue(key: string, value: number) {
  try { localStorage.setItem(key, String(value)); } catch {}
}

export default function LessonAudio({ slug, lesson, title, src, duration = 0, sections, speech }: Readonly<Props>) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [total, setTotal] = useState(duration);
  const [rate, setRate] = useState(1);
  const [speechIdx, setSpeechIdx] = useState(0);
  const [anchors, setAnchors] = useState<{ el: HTMLElement; idx: number }[]>([]);
  const useSpeech = !src && !!speech?.length;
  const list: { id: string; title: string }[] = src ? sections : (speech ?? []);
  const [speechOk, setSpeechOk] = useState(false);
  const supported = !!src || (useSpeech && speechOk);

  useEffect(() => {
    setRate(readNumber(RATE_KEY, 1));
    setSpeechOk("speechSynthesis" in window);
  }, []);

  // Small "listen from here" buttons next to each section heading.
  useEffect(() => {
    const found: { el: HTMLElement; idx: number }[] = [];
    list.forEach((s, idx) => {
      const h = s.id === "intro" ? null : document.getElementById(s.id);
      if (!h) return;
      const holder = document.createElement("span");
      holder.className = "audio-anchor";
      h.appendChild(holder);
      found.push({ el: holder, idx });
    });
    setAnchors(found);
    return () => found.forEach((a) => a.el.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // ---- Web Speech fallback ----
  const speakFrom = useCallback((idx: number) => {
    if (!speech) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const run = (i: number) => {
      if (i >= speech.length) { setPlaying(false); setDone(lesson, true); return; }
      setSpeechIdx(i);
      const u = new SpeechSynthesisUtterance(speech[i].text);
      u.rate = rate;
      u.lang = "en-US";
      u.onend = () => { if (!synth.paused) run(i + 1); };
      synth.speak(u);
    };
    run(idx);
    setPlaying(true);
  }, [speech, rate, lesson]);

  useEffect(() => () => { if (useSpeech) window.speechSynthesis.cancel(); }, [useSpeech]);

  // ---- Controls ----
  const playFrom = (idx: number) => {
    setOpen(true);
    if (useSpeech) { speakFrom(idx); return; }
    const a = audio.current;
    if (!a) return;
    a.currentTime = sections[idx]?.start ?? 0;
    void a.play();
  };

  const toggle = () => {
    setOpen(true);
    if (useSpeech) {
      const synth = window.speechSynthesis;
      if (playing) { synth.pause(); setPlaying(false); }
      else if (synth.paused) { synth.resume(); setPlaying(true); }
      else speakFrom(speechIdx);
      return;
    }
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };

  const skip = (secs: number) => {
    if (useSpeech) { speakFrom(Math.min(Math.max(0, speechIdx + Math.sign(secs)), list.length - 1)); return; }
    const a = audio.current;
    if (a) a.currentTime = Math.min(Math.max(0, a.currentTime + secs), a.duration || total);
  };

  const cycleRate = () => {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(next);
    writeValue(RATE_KEY, next);
    if (audio.current) audio.current.playbackRate = next;
    if (useSpeech && playing) speakFrom(speechIdx); // speech rate applies to new utterances
  };

  const close = () => {
    if (useSpeech) window.speechSynthesis.cancel();
    audio.current?.pause();
    setPlaying(false);
    setOpen(false);
  };

  // Keep the OS lock-screen / media keys in step.
  useEffect(() => {
    if (!open || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: `Learning Agents · Lesson ${lesson}` });
    navigator.mediaSession.setActionHandler("seekbackward", () => skip(-15));
    navigator.mediaSession.setActionHandler("seekforward", () => skip(15));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!supported) return null;

  const current = useSpeech ? speechIdx : Math.max(0, sections.findLastIndex((s) => s.start <= time + 0.5));
  const progress = useSpeech ? speechIdx / Math.max(1, list.length) : time / Math.max(1, total);
  const label = useSpeech ? "Listen (device voice)" : `Listen · ${Math.round(total / 60)} min`;

  return (
    <>
      {src && (
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const a = e.currentTarget;
            a.playbackRate = rate;
            setTotal(a.duration || duration);
            const saved = readNumber(posKey(slug), 0);
            if (saved > 5 && saved < a.duration - 10) { a.currentTime = saved; setTime(saved); }
          }}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setTime(t);
            if (Math.floor(t) % 5 === 0) writeValue(posKey(slug), t);
          }}
          onPlay={() => { setPlaying(true); setOpen(true); }}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); writeValue(posKey(slug), 0); setDone(lesson, true); }}
        />
      )}

      <button type="button" onClick={toggle} className="audio-start" aria-label={`${playing ? "Pause" : "Play"} audio of this lesson`}>
        <span className="audio-start-icon" aria-hidden>{playing ? "❚❚" : "▶"}</span>
        <span>{label}</span>
        {!useSpeech && time > 5 && !playing && <span className="text-[var(--ink-faint)]">· resume at {fmt(time)}</span>}
      </button>

      {anchors.map((a) =>
        createPortal(
          <button type="button" className="audio-section-btn" onClick={() => playFrom(a.idx)} aria-label={`Listen from “${list[a.idx].title}”`} title="Listen from here">
            ▶
          </button>,
          a.el,
          `a-${a.idx}`,
        ),
      )}

      {open && (
        <section className="audio-bar" aria-label="Lesson audio player">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-5">
            <button type="button" className="audio-btn" onClick={() => skip(-15)} aria-label={useSpeech ? "Previous section" : "Back 15 seconds"}>{useSpeech ? "⏮" : "↺15"}</button>
            <button type="button" className="audio-btn audio-play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
            <button type="button" className="audio-btn" onClick={() => skip(15)} aria-label={useSpeech ? "Next section" : "Forward 15 seconds"}>{useSpeech ? "⏭" : "15↻"}</button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs text-[var(--ink-soft)]">
                <span className="font-mono text-[var(--ink-faint)]">{String(lesson).padStart(2, "0")}</span> {list[current]?.title}
              </div>
              {useSpeech ? (
                <div className="audio-track"><div className="audio-fill" style={{ width: `${progress * 100}%` }} /></div>
              ) : (
                <input type="range" className="audio-range" min={0} max={total || 1} step={1} value={time} aria-label="Seek"
                  style={{ ["--p" as string]: `${progress * 100}%` }}
                  onChange={(e) => { const a = audio.current; if (a) a.currentTime = Number(e.target.value); }} />
              )}
            </div>
            {!useSpeech && <span className="hidden font-mono text-xs text-[var(--ink-faint)] sm:inline">{fmt(time)} / {fmt(total)}</span>}
            <button type="button" className="audio-btn font-mono text-xs" onClick={cycleRate} aria-label="Playback speed">{rate}×</button>
            <button type="button" className="audio-btn" onClick={close} aria-label="Close player">✕</button>
          </div>
        </section>
      )}
    </>
  );
}
