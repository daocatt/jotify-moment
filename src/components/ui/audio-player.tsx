"use client";

import * as React from "react";
import { Loader2, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/* ══════════════════════════════════════════════════════════════════════════
 * Waveform data
 *
 * Real peaks are decoded once per URL via Web Audio and cached in a module
 * level Map, so re-mounting a post never re-decodes. When decoding fails
 * (unsupported codec, blocked fetch, SSR) we fall back to a deterministic
 * pseudo-waveform derived from the URL — stable across renders, and visually
 * indistinguishable from a real one at this size.
 * ══════════════════════════════════════════════════════════════════════════ */

const peakCache = new Map<string, number[]>();

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth random walk + sine envelope → reads like speech, not noise. */
function buildFallbackBars(seed: string, count: number): number[] {
  const rand = mulberry32(hashString(seed));
  const bars: number[] = [];
  let prev = 0.5;
  for (let i = 0; i < count; i++) {
    const target = 0.18 + rand() * 0.82;
    prev = prev * 0.45 + target * 0.55;
    const envelope = Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 0.35 + 0.65;
    bars.push(Math.min(1, Math.max(0.14, prev * envelope)));
  }
  return bars;
}

async function decodePeaks(url: string, count: number): Promise<number[] | null> {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  let ctx: AudioContext | null = null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();

    ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(buffer);
    const channel = decoded.getChannelData(0);
    const block = Math.max(1, Math.floor(channel.length / count));

    const raw: number[] = [];
    let max = 0;
    for (let i = 0; i < count; i++) {
      const start = i * block;
      let sum = 0;
      for (let j = 0; j < block; j++) sum += Math.abs(channel[start + j] || 0);
      const value = sum / block;
      raw.push(value);
      if (value > max) max = value;
    }
    if (max <= 0) return null;

    const peaks = raw.map((v) => Math.min(1, Math.max(0.14, v / max)));
    peakCache.set(url, peaks);
    return peaks;
  } catch {
    return null;
  } finally {
    void ctx?.close().catch(() => {});
  }
}

function useWaveform(url: string, count: number): number[] {
  const fallback = React.useMemo(() => buildFallbackBars(url, count), [url, count]);
  const [peaks, setPeaks] = React.useState<number[] | null>(() => peakCache.get(url) ?? null);

  React.useEffect(() => {
    if (peakCache.has(url)) return;
    let alive = true;
    decodePeaks(url, count).then((next) => {
      if (alive && next) setPeaks(next);
    });
    return () => {
      alive = false;
    };
  }, [url, count]);

  return peaks ?? fallback;
}

/* ══════════════════════════════════════════════════════════════════════════
 * Helpers
 * ══════════════════════════════════════════════════════════════════════════ */

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const BAR_COUNT = 40;

/* ══════════════════════════════════════════════════════════════════════════
 * AudioPlayer
 * ══════════════════════════════════════════════════════════════════════════ */

export interface AudioPlayerProps {
  src: string;
  /** Fallback duration (seconds) used before metadata loads. */
  duration?: number;
  className?: string;
  /** Number of waveform bars. */
  bars?: number;
}

export function AudioPlayer({ src, duration, className, bars = BAR_COUNT }: AudioPlayerProps) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSeeking, setIsSeeking] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [mediaDuration, setMediaDuration] = React.useState(duration ?? 0);

  // Media events can fire before React attaches its listeners (cached resources
  // resolve synchronously), so also sync the duration from the element itself.
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const sync = () => {
      const d = audio.duration;
      if (Number.isFinite(d) && d > 0) setMediaDuration(d);
    };
    audio.addEventListener("loadedmetadata", sync);
    audio.addEventListener("durationchange", sync);
    const id = window.setTimeout(sync, 0);
    return () => {
      window.clearTimeout(id);
      audio.removeEventListener("loadedmetadata", sync);
      audio.removeEventListener("durationchange", sync);
    };
  }, [src]);

  const waveform = useWaveform(src, bars);
  const total = mediaDuration > 0 ? mediaDuration : duration ?? 0;
  const progress = total > 0 ? Math.min(1, currentTime / total) : 0;

  const togglePlay = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setIsLoading(true);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false))
        .finally(() => setIsLoading(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const ratioFromClientX = React.useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }, []);

  const commitSeek = React.useCallback(
    (ratio: number) => {
      const audio = audioRef.current;
      const next = ratio * total;
      setCurrentTime(next);
      if (audio && Number.isFinite(total) && total > 0) {
        audio.currentTime = next;
      }
    },
    [total]
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsSeeking(true);
    setCurrentTime(ratioFromClientX(event.clientX) * total);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeeking) return;
    setCurrentTime(ratioFromClientX(event.clientX) * total);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeeking) return;
    setIsSeeking(false);
    commitSeek(ratioFromClientX(event.clientX));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.1 : 0.05;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      commitSeek(Math.min(1, progress + step));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      commitSeek(Math.max(0, progress - step));
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      togglePlay();
    }
  };

  return (
    <div
      className={cn(
        "flex w-full max-w-[340px] items-center gap-3 rounded-lg border border-border bg-muted/40 px-2.5 py-2",
        className
      )}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => {
          const d = event.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setMediaDuration(d);
        }}
        onDurationChange={(event) => {
          const d = event.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setMediaDuration(d);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onTimeUpdate={(event) => {
          if (isSeeking) return;
          setCurrentTime(event.currentTarget.currentTime);
        }}
        className="hidden"
      />

      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? "暂停语音" : "播放语音"}
        className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-background transition-transform duration-150 hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        {isLoading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : isPlaying ? (
          <Pause size={13} fill="currentColor" />
        ) : (
          <Play size={13} fill="currentColor" className="ml-0.5" />
        )}
      </button>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="语音进度"
        aria-valuemin={0}
        aria-valuemax={Math.round(total)}
        aria-valuenow={Math.round(currentTime)}
        aria-valuetext={`${formatTime(currentTime)} / ${formatTime(total)}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="group relative flex h-8 flex-1 cursor-pointer touch-none select-none items-center focus-visible:outline-none"
      >
        <div className="flex h-full w-full items-center gap-[2px]">
          {waveform.map((height, index) => {
            const played = index / waveform.length < progress;
            return (
              <span
                key={index}
                style={{ height: `${Math.round(height * 100)}%` }}
                className={cn(
                  "flex-1 rounded-full transition-colors duration-150",
                  played ? "bg-[var(--theme-color-accent)]" : "bg-foreground/15"
                )}
              />
            );
          })}
        </div>
        {/* Playhead */}
        <span
          aria-hidden
          style={{ left: `${progress * 100}%` }}
          className={cn(
            "pointer-events-none absolute top-1/2 h-6 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--theme-color-accent)] transition-opacity",
            isSeeking ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          )}
        />
      </div>

      <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
        {formatTime(currentTime)} / {total > 0 ? formatTime(total) : "--:--"}
      </span>
    </div>
  );
}
