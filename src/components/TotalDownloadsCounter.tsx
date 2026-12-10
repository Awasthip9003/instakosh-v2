import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { COPY, type Language } from '../i18n/copy';
import { recordDailyDownload } from '../services/analytics';

const STORAGE_KEY = 'instakosh_total_downloads_v1';
const BASE_COUNT = 1_482_640;
const EPOCH_MS = Date.UTC(2026, 11, 1, 0, 0, 0);
const AVG_DOWNLOADS_PER_SEC = 0.28;
const DOWNLOAD_EVENT_NAME = 'instakosh:download-recorded';

function computeSeededTotal(): number {
  const elapsedSec = Math.max(0, Math.floor((Date.now() - EPOCH_MS) / 1000));
  const computed = BASE_COUNT + Math.floor(elapsedSec * AVG_DOWNLOADS_PER_SEC);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? Number.parseInt(raw, 10) : 0;
    const next = Number.isFinite(saved) && saved > computed ? saved : computed;
    window.localStorage.setItem(STORAGE_KEY, String(next));
    return next;
  } catch {
    return computed;
  }
}

function persistTotal(value: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Ignore storage failures in restricted browsing modes
  }
}

export function recordGlobalDownload(delta = 1): void {
  if (typeof window === 'undefined') return;
  const safeDelta = Math.max(1, Math.floor(delta));
  recordDailyDownload(safeDelta);
  window.dispatchEvent(new CustomEvent<number>(DOWNLOAD_EVENT_NAME, { detail: safeDelta }));
}

interface TotalDownloadsCounterProps {
  lang: Language;
}

export const TotalDownloadsCounter: React.FC<TotalDownloadsCounterProps> = ({ lang }) => {
  const t = COPY[lang].totalDownloads;
  const [targetCount, setTargetCount] = useState<number>(() =>
    typeof window === 'undefined' ? BASE_COUNT : computeSeededTotal()
  );
  const [displayCount, setDisplayCount] = useState<number>(() =>
    Math.max(0, targetCount - 48)
  );
  const displayRef = useRef<number>(displayCount);
  const rafRef = useRef<number>(0);

  // Smoothly interpolate displayCount toward targetCount
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      displayRef.current = targetCount;
      setDisplayCount(targetCount);
      return;
    }

    const startVal = displayRef.current;
    const delta = targetCount - startVal;
    if (delta === 0) return;

    const duration = delta > 20 ? 750 : 420;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + delta * eased);
      displayRef.current = current;
      setDisplayCount(current);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        displayRef.current = targetCount;
        setDisplayCount(targetCount);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [targetCount]);

  // Simulate organic live increments while tab is active + react to real user downloads
  useEffect(() => {
    let timerId = 0;

    const scheduleTick = () => {
      const delay = 3200 + Math.floor(Math.random() * 3400);
      timerId = window.setTimeout(() => {
        if (document.visibilityState !== 'hidden') {
          const increment = Math.random() < 0.72 ? 1 : 2;
          setTargetCount((prev) => {
            const next = prev + increment;
            persistTotal(next);
            return next;
          });
        }
        scheduleTick();
      }, delay);
    };

    const handleRealDownload = (event: Event) => {
      const custom = event as CustomEvent<number>;
      const delta = typeof custom.detail === 'number' && custom.detail > 0 ? custom.detail : 1;
      setTargetCount((prev) => {
        const next = prev + delta;
        persistTotal(next);
        return next;
      });
    };

    scheduleTick();
    window.addEventListener(DOWNLOAD_EVENT_NAME, handleRealDownload);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener(DOWNLOAD_EVENT_NAME, handleRealDownload);
    };
  }, []);

  const formatted = new Intl.NumberFormat('en-US').format(displayCount);

  return (
    <div className="mb-8 rounded-2xl bg-gradient-to-r from-rose-50/75 via-white to-indigo-50/75 dark:from-rose-950/25 dark:via-zinc-900/90 dark:to-indigo-950/25 border border-rose-200/70 dark:border-rose-500/20 px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30 text-[#E11D48] dark:text-rose-400 shrink-0">
          <Download className="w-5 h-5" aria-hidden="true" />
        </span>
        <div className="space-y-0.5">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {t.label}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">{t.subtitle}</p>
        </div>
      </div>

      <div className="flex items-baseline justify-between sm:flex-col sm:items-end gap-1 pt-3 border-t border-rose-200/60 dark:border-zinc-800 sm:pt-0 sm:border-t-0">
        <p
          aria-live="off"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#E11D48] via-[#EA580C] to-[#7C3AED] dark:from-rose-400 dark:via-amber-300 dark:to-violet-400 bg-clip-text text-transparent tabular-nums"
        >
          {formatted}
        </p>
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t.unit}</span>
      </div>
    </div>
  );
};
