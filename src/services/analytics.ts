import type { Language } from '../i18n/copy';

const ANALYTICS_STORAGE_KEY = 'instakosh_daily_stats_v1';
const ANALYTICS_EVENT_NAME = 'instakosh:analytics-updated';

interface StoredDayDelta {
  downloads: number;
  attempts: number;
  successes: number;
}

type StoredAnalyticsMap = Record<string, StoredDayDelta>;

export interface DailyAnalyticsPoint {
  dateKey: string;
  label: string;
  fullDate: string;
  downloads: number;
  successRate: number;
  attempts: number;
  successes: number;
}

function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function hashDateKey(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function loadStoredAnalytics(): StoredAnalyticsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as StoredAnalyticsMap) : {};
  } catch {
    return {};
  }
}

function saveStoredAnalytics(map: StoredAnalyticsMap): void {
  if (typeof window === 'undefined') return;
  try {
    // Keep at most the most recent 30 days
    const keys = Object.keys(map).sort().slice(-30);
    const trimmed: StoredAnalyticsMap = {};
    for (const k of keys) {
      trimmed[k] = map[k];
    }
    window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordDailyDownload(delta = 1): void {
  if (typeof window === 'undefined') return;
  const safeDelta = Math.max(1, Math.floor(delta));
  const todayKey = getDateKey(new Date());
  const map = loadStoredAnalytics();
  const prev = map[todayKey] || { downloads: 0, attempts: 0, successes: 0 };
  map[todayKey] = {
    downloads: prev.downloads + safeDelta,
    attempts: prev.attempts,
    successes: prev.successes,
  };
  saveStoredAnalytics(map);
  window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT_NAME));
}

export function recordExtractionAttempt(success: boolean): void {
  if (typeof window === 'undefined') return;
  const todayKey = getDateKey(new Date());
  const map = loadStoredAnalytics();
  const prev = map[todayKey] || { downloads: 0, attempts: 0, successes: 0 };
  map[todayKey] = {
    downloads: prev.downloads,
    attempts: prev.attempts + 1,
    successes: prev.successes + (success ? 1 : 0),
  };
  saveStoredAnalytics(map);
  window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT_NAME));
}

export function subscribeAnalyticsUpdates(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(ANALYTICS_EVENT_NAME, callback);
  return () => window.removeEventListener(ANALYTICS_EVENT_NAME, callback);
}

export function getDailyAnalyticsSeries(days: 7 | 14, lang: Language): DailyAnalyticsPoint[] {
  const stored = loadStoredAnalytics();
  const now = new Date();
  const locale = lang === 'mr' ? 'mr-IN' : 'en-US';
  const shortFormatter = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  });
  const fullFormatter = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const points: DailyAnalyticsPoint[] = [];

  for (let offset = days - 1; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const dateKey = getDateKey(d);
    const seed = hashDateKey(dateKey);
    const dayOfWeek = d.getDay();
    const weekendLift = dayOfWeek === 0 || dayOfWeek === 6 ? 2150 : 0;

    // Seeded baseline matching TotalDownloadsCounter daily throughput (~22k-27k/day)
    const baseDownloads = 21400 + (seed % 4650) + weekendLift;
    const baseAttempts = Math.round(baseDownloads * 0.78);
    const baseSuccessRate = 96.4 + ((seed >>> 8) % 28) / 10; // 96.4% - 99.1%
    const baseSuccesses = Math.round((baseAttempts * baseSuccessRate) / 100);

    // For today, scale baseline gracefully by elapsed day fraction so real increments stand out clearly
    let scaledBaseDownloads = baseDownloads;
    let scaledBaseAttempts = baseAttempts;
    let scaledBaseSuccesses = baseSuccesses;
    if (offset === 0) {
      const minutesElapsed = now.getHours() * 60 + now.getMinutes();
      const dayFraction = Math.max(0.18, minutesElapsed / 1440);
      scaledBaseDownloads = Math.round(baseDownloads * dayFraction);
      scaledBaseAttempts = Math.round(baseAttempts * dayFraction);
      scaledBaseSuccesses = Math.round(baseSuccesses * dayFraction);
    }

    const delta = stored[dateKey] || { downloads: 0, attempts: 0, successes: 0 };
    const totalDownloads = scaledBaseDownloads + delta.downloads;
    const totalAttempts = scaledBaseAttempts + delta.attempts;
    const totalSuccesses = scaledBaseSuccesses + delta.successes;
    const successRate =
      totalAttempts > 0
        ? Math.min(100, Number(((totalSuccesses / totalAttempts) * 100).toFixed(1)))
        : 98.0;

    points.push({
      dateKey,
      label: shortFormatter.format(d),
      fullDate: fullFormatter.format(d),
      downloads: totalDownloads,
      successRate,
      attempts: totalAttempts,
      successes: totalSuccesses,
    });
  }

  return points;
}
