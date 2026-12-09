import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY, type Language } from '../i18n/copy';
import {
  buildProxyDownloadUrl,
  buildProxyPreviewUrl,
  clearHistoryStorage,
  extractInstagramFromClient,
  extractInstagramUrlFromText,
  isOwnAppUrl,
  loadHistory,
  saveHistoryEntry,
} from '../services/instagramClient';
import type {
  DownloadTab,
  ExtractedMediaItem,
  ExtractionResult,
  HistoryEntry,
} from '../types/instagram';
import { recordGlobalDownload } from './TotalDownloadsCounter';

export interface ExtractorWorkspaceHandle {
  pasteAndFetch: () => Promise<void>;
  focusInput: () => void;
}

interface ExtractorWorkspaceProps {
  lang: Language;
  onNotify: (message: string) => void;
}

const WORKING_SAMPLE_REEL_URL = 'https://www.instagram.com/reel/DgmNDGEhBj2/';

const SUPPORTED_FORMAT_HINTS: Record<DownloadTab, string> = {
  all: 'instagram.com/reel/... · /p/... · /stories/...',
  video: 'instagram.com/reel/... · /tv/...',
  story: 'instagram.com/stories/username/...',
  photo: 'instagram.com/p/...',
};

const RESULTS_HEADER_VARIANTS = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const RESULTS_GRID_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.06,
      staggerChildren: 0.085,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.15,
      ease: [0.4, 0, 1, 1] as const,
    },
  },
};

const RESULT_CARD_VARIANTS = {
  hidden: {
    opacity: 0,
    y: 24,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 260,
      damping: 26,
      mass: 0.9,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.97,
    transition: {
      duration: 0.16,
      ease: [0.4, 0, 1, 1] as const,
    },
  },
};

export const ExtractorWorkspace = forwardRef<ExtractorWorkspaceHandle, ExtractorWorkspaceProps>(
  ({ lang, onNotify }, ref) => {
    const t = COPY[lang];
    const [activeTab, setActiveTab] = useState<DownloadTab>('all');
    const [urlInput, setUrlInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ExtractionResult | null>(null);
    const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [sharingId, setSharingId] = useState<string | null>(null);
    const [sharedId, setSharedId] = useState<string | null>(null);
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
    const [failedHistoryThumbs, setFailedHistoryThumbs] = useState<Record<string, boolean>>({});
    const [clipboardHelp, setClipboardHelp] = useState<string | null>(null);
    const localInputRef = useRef<HTMLInputElement | null>(null);
    const resultsRef = useRef<HTMLDivElement | null>(null);
    const shareMediaCacheRef = useRef<Map<string, File>>(new Map());

    const runExtraction = async (targetUrl: string) => {
      if (loading || !targetUrl.trim()) return;
      setClipboardHelp(null);
      setLoading(true);
      setResult(null);
      setFailedImages({});
      shareMediaCacheRef.current.clear();

      try {
        const extracted = await extractInstagramFromClient(targetUrl);
        setResult(extracted);
        if (extracted.ok && extracted.items.length > 0) {
          setHistory(saveHistoryEntry(extracted));
          window.setTimeout(() => {
            resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 120);
        }
      } finally {
        setLoading(false);
      }
    };

    const handlePasteFromClipboard = async () => {
      setClipboardHelp(null);
      // Read clipboard synchronously inside user gesture first
      if (navigator.clipboard?.readText) {
        try {
          const text = await navigator.clipboard.readText();
          const cleaned = extractInstagramUrlFromText(text);
          if (cleaned) {
            if (isOwnAppUrl(cleaned)) {
              setClipboardHelp(t.clipboardHasAppUrl);
              onNotify(t.clipboardHasAppUrl);
              localInputRef.current?.focus();
              return;
            }
            setUrlInput(cleaned);
            onNotify(t.pastedToast);
            localInputRef.current?.focus();
            if (/instagram\.com|instagr\.am/i.test(cleaned)) {
              void runExtraction(cleaned);
            }
            return;
          }
          onNotify(t.clipboardEmpty);
          localInputRef.current?.focus();
          return;
        } catch {
          // Fall through to execCommand fallback below
        }
      }

      // Fallback for older browsers / restricted WebViews
      if (localInputRef.current) {
        localInputRef.current.focus();
        try {
          const pastedOk = document.execCommand('paste');
          if (pastedOk && localInputRef.current.value.trim()) {
            const cleaned = extractInstagramUrlFromText(localInputRef.current.value);
            if (isOwnAppUrl(cleaned)) {
              setUrlInput('');
              setClipboardHelp(t.clipboardHasAppUrl);
              onNotify(t.clipboardHasAppUrl);
              return;
            }
            setUrlInput(cleaned);
            onNotify(t.pastedToast);
            if (/instagram\.com|instagr\.am/i.test(cleaned)) {
              void runExtraction(cleaned);
            }
            return;
          }
        } catch {
          // Ignore legacy execCommand failure
        }
      }

      const inIframe = (() => {
        try {
          return window.self !== window.top;
        } catch {
          return true;
        }
      })();
      const helpMsg = inIframe ? t.clipboardIframeHint : t.clipboardDenied;
      setClipboardHelp(helpMsg);
      onNotify(t.clipboardDenied);
      localInputRef.current?.focus();
      localInputRef.current?.select();
    };

    useImperativeHandle(ref, () => ({
      pasteAndFetch: handlePasteFromClipboard,
      focusInput: () => localInputRef.current?.focus(),
    }));

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextRaw = e.target.value;
      const prevLen = urlInput.length;
      setClipboardHelp(null);

      // Detect bulk paste from mobile keyboard clipboard chip (Gboard / SwiftKey)
      if (nextRaw.length - prevLen >= 12) {
        const cleaned = extractInstagramUrlFromText(nextRaw);
        if (cleaned && isOwnAppUrl(cleaned)) {
          setUrlInput('');
          setClipboardHelp(t.clipboardHasAppUrl);
          onNotify(t.clipboardHasAppUrl);
          return;
        }
        if (
          /^https?:\/\/(?:www\.|m\.|web\.)?(?:instagram\.com|instagr\.am)\/(?:(?:[^/\s]+\/)?(?:reel|reels|p|tv)|stories|share)\/[^/\s]+/i.test(
            cleaned
          )
        ) {
          setUrlInput(cleaned);
          void runExtraction(cleaned);
          return;
        }
      }

      setUrlInput(nextRaw);
    };

    const handleInputPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      setClipboardHelp(null);
      const rawPasted = e.clipboardData.getData('text');
      const cleaned = extractInstagramUrlFromText(rawPasted);
      if (cleaned && isOwnAppUrl(cleaned)) {
        e.preventDefault();
        setUrlInput('');
        setClipboardHelp(t.clipboardHasAppUrl);
        onNotify(t.clipboardHasAppUrl);
        return;
      }
      if (cleaned && /instagram\.com|instagr\.am/i.test(cleaned)) {
        e.preventDefault();
        setUrlInput(cleaned);
        onNotify(t.pastedToast);
        void runExtraction(cleaned);
      }
    };

    const handleExtract = async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      const cleaned = extractInstagramUrlFromText(urlInput);
      if (cleaned && cleaned !== urlInput) {
        setUrlInput(cleaned);
      }
      await runExtraction(cleaned || urlInput);
    };

    const handleCopyText = async (text: string, id: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        onNotify(t.copiedToast);
        setTimeout(() => {
          setCopiedId((prev) => (prev === id ? null : prev));
        }, 1800);
      } catch {
        onNotify(t.clipboardDenied);
      }
    };

    const handleShareMedia = async (item: ExtractedMediaItem, resultData: ExtractionResult) => {
      if (sharingId) return;

      const shareTitle = resultData.authorHandle
        ? `${resultData.authorHandle} · InstaKosh`
        : 'InstaKosh';
      const shareText = resultData.caption ? resultData.caption.slice(0, 140) : undefined;
      const fallbackUrl = item.url || resultData.normalizedUrl;

      const copyFallback = async (message: string) => {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(fallbackUrl);
          }
          onNotify(message);
        } catch {
          onNotify(t.shareError);
        }
      };

      if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
        await copyFallback(t.shareFallbackCopied);
        return;
      }

      const expectedMime = item.type === 'video' ? 'video/mp4' : 'image/jpeg';
      const supportsFileShare = (() => {
        if (typeof navigator.canShare !== 'function') return false;
        try {
          const probeFile = new File([''], item.filename, { type: expectedMime });
          return navigator.canShare({ files: [probeFile] });
        } catch {
          return false;
        }
      })();

      const markShared = (countDownload: boolean) => {
        if (countDownload) {
          recordGlobalDownload(1);
        }
        setSharedId(item.id);
        onNotify(t.sharedToast);
        window.setTimeout(() => {
          setSharedId((prev) => (prev === item.id ? null : prev));
        }, 2000);
      };

      const getErrorName = (err: unknown): string =>
        err && typeof err === 'object' && 'name' in err
          ? String((err as { name: unknown }).name)
          : '';

      // If browser supports sharing URLs/text only, invoke share immediately inside user gesture
      if (!supportsFileShare) {
        try {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            url: fallbackUrl,
          });
          markShared(false);
        } catch (err) {
          if (getErrorName(err) === 'AbortError') return;
          await copyFallback(t.shareFallbackCopied);
        }
        return;
      }

      // Fast path: cached File can be shared immediately within user gesture
      const cachedFile = shareMediaCacheRef.current.get(item.id);
      if (cachedFile) {
        try {
          await navigator.share({
            files: [cachedFile],
            title: shareTitle,
            text: shareText,
          });
          markShared(true);
          return;
        } catch (err) {
          if (getErrorName(err) === 'AbortError') return;
          // Fall through to URL share or clipboard fallback below
        }
      }

      // Fetch proxied media file and share via native Web Share sheet
      setSharingId(item.id);
      let fetchedFile: File | null = null;
      try {
        const previewSrc = buildProxyPreviewUrl(item.url, item.filename, resultData.extractedVia);
        const res = await fetch(previewSrc);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const blob = await res.blob();
        const rawType = (blob.type || expectedMime).split(';')[0].trim().toLowerCase();
        const cleanMime =
          rawType.startsWith('video/') || rawType.startsWith('image/')
            ? rawType
            : expectedMime;
        const candidateFile = new File([blob], item.filename, { type: cleanMime });

        if (navigator.canShare({ files: [candidateFile] })) {
          fetchedFile = candidateFile;
          if (blob.size <= 50 * 1024 * 1024) {
            shareMediaCacheRef.current.set(item.id, candidateFile);
          }
          await navigator.share({
            files: [candidateFile],
            title: shareTitle,
            text: shareText,
          });
          markShared(true);
          return;
        }

        // Device declined this specific file object; try sharing URL instead
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: fallbackUrl,
        });
        markShared(false);
      } catch (err) {
        const errName = getErrorName(err);
        if (errName === 'AbortError') return;
        if (errName === 'NotAllowedError' && fetchedFile) {
          onNotify(t.shareReadyRetry);
          return;
        }
        // Final fallback: try URL share, else copy media URL
        try {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            url: fallbackUrl,
          });
          markShared(false);
        } catch (urlErr) {
          if (getErrorName(urlErr) === 'AbortError') return;
          await copyFallback(t.shareError);
        }
      } finally {
        setSharingId((prev) => (prev === item.id ? null : prev));
      }
    };

    const handleLoadHistoryItem = (entry: HistoryEntry) => {
      shareMediaCacheRef.current.clear();
      setUrlInput(entry.sourceUrl);
      setResult({
        ok: true,
        sourceUrl: entry.sourceUrl,
        normalizedUrl: entry.sourceUrl,
        kind: entry.kind,
        authorHandle: entry.authorHandle,
        caption: entry.caption,
        items: entry.items,
        extractedVia: 'server-graphql',
        extractedAt: entry.savedAt,
      });
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    };

    const filteredItems =
      result?.ok && result.items.length > 0
        ? result.items.filter((item) => {
            if (activeTab === 'video') return item.type === 'video';
            if (activeTab === 'photo') return item.type === 'photo';
            return true;
          })
        : [];

    const displayItems =
      filteredItems.length > 0 ? filteredItems : result?.ok ? result.items : [];

    return (
      <section
        id="downloader"
        className="py-8 sm:py-12 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 transition-colors duration-200"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centered Category Selector & Elevated Studio Input Container */}
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-4">
              <div
                role="tablist"
                aria-label="Instagram Media Type"
                className="inline-flex items-center gap-1 p-1 bg-zinc-100/90 dark:bg-zinc-900 rounded-xl border border-zinc-200/90 dark:border-zinc-800 overflow-x-auto max-w-full"
              >
                {(
                  [
                    {
                      key: 'all',
                      Icon: Layers,
                      pill: 'bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-950/60 dark:to-pink-950/60 ring-rose-200 dark:ring-rose-500/40',
                      icon: 'text-[#E11D48] dark:text-rose-400',
                    },
                    {
                      key: 'video',
                      Icon: Film,
                      pill: 'bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/60 dark:to-amber-950/60 ring-orange-200 dark:ring-orange-500/40',
                      icon: 'text-[#EA580C] dark:text-orange-400',
                    },
                    {
                      key: 'story',
                      Icon: Clock,
                      pill: 'bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/60 dark:to-purple-950/60 ring-violet-200 dark:ring-violet-500/40',
                      icon: 'text-[#7C3AED] dark:text-violet-400',
                    },
                    {
                      key: 'photo',
                      Icon: ImageIcon,
                      pill: 'bg-gradient-to-r from-sky-50 to-teal-50 dark:from-sky-950/60 dark:to-teal-950/60 ring-sky-200 dark:ring-sky-500/40',
                      icon: 'text-[#0284C7] dark:text-sky-400',
                    },
                  ] as const
                ).map(({ key: tabKey, Icon, pill, icon }) => {
                  const active = activeTab === tabKey;
                  return (
                    <button
                      key={tabKey}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tabKey)}
                      className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48] ${
                        active
                          ? 'text-zinc-900 dark:text-zinc-50'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="instakosh-active-tab"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className={`absolute inset-0 ${pill} rounded-lg shadow-sm ring-1`}
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <Icon
                          className={`w-3.5 h-3.5 transition-colors ${
                            active ? icon : 'text-zinc-400 dark:text-zinc-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{t.tabs[tabKey]}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Link Extraction Form */}
            <form onSubmit={handleExtract} className="space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch gap-3 p-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-[0_14px_40px_-14px_rgba(24,24,27,0.12)] dark:shadow-[0_14px_40px_-14px_rgba(0,0,0,0.55)] focus-within:border-[#E11D48] dark:focus-within:border-rose-500 focus-within:ring-4 focus-within:ring-rose-500/10 dark:focus-within:ring-rose-500/15 transition-all">
                <div className="flex-1 flex items-center gap-2 min-w-0 bg-zinc-50/80 dark:bg-zinc-950/80 rounded-xl px-3 py-1 border border-zinc-200/70 dark:border-zinc-800/80">
                  <Link2
                    className="hidden sm:block w-4 h-4 text-rose-400 dark:text-rose-400/80 shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    ref={localInputRef}
                    type="url"
                    inputMode="url"
                    value={urlInput}
                    onChange={handleInputChange}
                    onPaste={handleInputPaste}
                    placeholder={t.placeholders[activeTab]}
                    aria-label="Instagram Link"
                    className="flex-1 min-h-[44px] px-1 bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm sm:text-base font-mono focus:outline-none min-w-0"
                  />
                  {urlInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setUrlInput('');
                        setResult(null);
                        setClipboardHelp(null);
                        shareMediaCacheRef.current.clear();
                        localInputRef.current?.focus();
                      }}
                      aria-label={t.clearBtn}
                      className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-md transition-colors shrink-0 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePasteFromClipboard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#BE123C] dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5 text-[#E11D48] dark:text-rose-400" aria-hidden="true" />
                    <span>{t.pasteBtn}</span>
                  </motion.button>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  aria-busy={loading}
                  animate={
                    loading
                      ? { y: [0, -3.5, 0], scale: [1, 1.015, 1] }
                      : { y: 0, scale: 1 }
                  }
                  transition={
                    loading
                      ? { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.18 }
                  }
                  whileHover={loading ? undefined : { y: -1 }}
                  whileTap={loading ? undefined : { scale: 0.98 }}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] disabled:opacity-90 disabled:cursor-wait rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-rose-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t.extracting}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>{t.downloadAction}</span>
                    </>
                  )}
                </motion.button>
              </div>

              {clipboardHelp && (
                <p
                  role="status"
                  className="text-xs font-medium text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-lg px-3.5 py-2.5"
                >
                  {clipboardHelp}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400 px-1">
                <span className="font-mono truncate">
                  {t.sampleHint} {SUPPORTED_FORMAT_HINTS[activeTab]}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('all');
                    setUrlInput(WORKING_SAMPLE_REEL_URL);
                    void runExtraction(WORKING_SAMPLE_REEL_URL);
                  }}
                  className="font-medium text-[#E11D48] dark:text-rose-400 hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                >
                  {t.trySampleReel}
                </button>
              </div>
            </form>

            {/* Error State */}
            <AnimatePresence>
              {result && !result.ok && (
                <motion.div
                  key="extract-error"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  role="alert"
                  className="mt-6 p-5 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/40 text-zinc-900 dark:text-zinc-100"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                      {lang === 'mr' ? 'मीडिया मिळू शकला नाही' : 'Extraction could not complete'}
                    </p>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {lang === 'mr' ? result.errorMessageMr || result.errorMessage : result.errorMessage}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div ref={resultsRef} className="scroll-mt-20">
            <AnimatePresence mode="wait" initial={false}>
              {/* Shimmer Loading Skeletons matching the Media Card Layout */}
              {loading && (
                <motion.div
                  key="extract-loading-skeletons"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  aria-busy="true"
                  aria-label={t.extracting}
                  className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-800"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
                    <div className="space-y-2">
                      <div className="h-6 w-48 rounded-lg skeleton-shimmer" />
                      <div className="flex items-center gap-2">
                        <div className="h-3.5 w-24 rounded skeleton-shimmer" />
                        <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
                        <div className="h-3.5 w-12 rounded skeleton-shimmer" />
                        <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
                        <div className="h-3.5 w-14 rounded skeleton-shimmer" />
                      </div>
                    </div>
                    <div className="hidden sm:flex flex-col gap-1.5 w-72">
                      <div className="h-3.5 w-full rounded skeleton-shimmer" />
                      <div className="h-3.5 w-4/5 rounded skeleton-shimmer" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[0, 1, 2].map((idx) => {
                      const responsiveVisibility =
                        idx === 1 ? 'hidden sm:flex' : idx === 2 ? 'hidden lg:flex' : 'flex';
                      return (
                        <motion.div
                          key={`skeleton-card-${idx}`}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.24,
                            delay: idx * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`${responsiveVisibility} flex-col border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden shadow-xs`}
                        >
                          <div className="relative aspect-[9/16] max-h-[460px] skeleton-shimmer-dark flex items-center justify-center">
                            <Film className="w-10 h-10 text-rose-400/70 dark:text-rose-300/40" aria-hidden="true" />
                          </div>

                          <div className="p-4 flex flex-col gap-2.5">
                            <div className="flex items-center justify-between">
                              <div className="h-3.5 w-20 rounded skeleton-shimmer" />
                              <div className="h-3.5 w-12 rounded skeleton-shimmer" />
                            </div>

                            <div className="w-full min-h-[44px] rounded-xl skeleton-shimmer" />
                            <div className="w-full min-h-[42px] rounded-xl skeleton-shimmer" />
                            <div className="w-full min-h-[40px] rounded-xl skeleton-shimmer" />

                            <div className="grid grid-cols-2 gap-2">
                              <div className="min-h-[40px] rounded-lg skeleton-shimmer" />
                              <div className="min-h-[40px] rounded-lg skeleton-shimmer" />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Extracted Results (preview + direct MP4 / JPG downloads) */}
              {!loading && result && result.ok && displayItems.length > 0 && (
                <motion.div
                  key={`extract-results-${result.extractedAt}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-800"
                >
                  <motion.div
                    variants={RESULTS_HEADER_VARIANTS}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-wrap items-baseline justify-between gap-4 mb-6"
                  >
                    <div>
                      <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                        {t.resultsHeading}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {result.authorHandle && (
                          <span className="font-medium text-zinc-800 dark:text-zinc-200">
                            {result.authorHandle}
                          </span>
                        )}
                        {result.authorHandle && <span aria-hidden="true">·</span>}
                        <span className="capitalize font-mono">{result.kind}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {displayItems.length}{' '}
                          {displayItems.length === 1 ? t.fileSingular : t.filePlural}
                        </span>
                      </div>
                    </div>
                    {result.caption && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-xl line-clamp-2">
                        {result.caption}
                      </p>
                    )}
                  </motion.div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`results-grid-${result.extractedAt}-${activeTab}`}
                      variants={RESULTS_GRID_VARIANTS}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                      {displayItems.map((item) => {
                        const downloadHref = buildProxyDownloadUrl(item, result.extractedVia);
                        const videoPreviewSrc =
                          item.type === 'video'
                            ? buildProxyPreviewUrl(item.url, item.filename, result.extractedVia)
                            : undefined;
                        const posterPreviewSrc = item.thumbnailUrl
                          ? buildProxyPreviewUrl(
                              item.thumbnailUrl,
                              item.filename.replace(/\.mp4$/i, '.jpg'),
                              result.extractedVia
                            )
                          : undefined;
                        const imgPreviewSrc =
                          item.type === 'photo'
                            ? buildProxyPreviewUrl(item.url, item.filename, result.extractedVia)
                            : posterPreviewSrc;
                        const imgBroken = failedImages[item.id];
                        const thumbDownloadHref = item.thumbnailUrl
                          ? buildProxyDownloadUrl(
                              {
                                ...item,
                                url: item.thumbnailUrl,
                                filename: item.filename.replace(/\.mp4$/i, '_cover.jpg'),
                              },
                              result.extractedVia
                            )
                          : undefined;

                        return (
                          <motion.article
                            key={item.id}
                            variants={RESULT_CARD_VARIANTS}
                            whileHover={{
                              y: -4,
                              transition: { type: 'spring', stiffness: 360, damping: 26 },
                            }}
                            className="flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden shadow-xs hover:shadow-[0_16px_38px_-14px_rgba(24,24,27,0.16)] dark:hover:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.65)] transition-shadow"
                          >
                        <div
                          className={`relative ${
                            item.type === 'photo'
                              ? 'aspect-[4/5] max-h-[420px] bg-rose-50/60 dark:bg-indigo-950/60'
                              : 'aspect-[9/16] max-h-[430px] bg-slate-900'
                          } overflow-hidden`}
                        >
                          {item.type === 'video' && videoPreviewSrc ? (
                            <video
                              key={videoPreviewSrc}
                              src={videoPreviewSrc}
                              poster={posterPreviewSrc}
                              controls
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-contain bg-slate-900"
                            />
                          ) : imgPreviewSrc && !imgBroken ? (
                            <img
                              src={imgPreviewSrc}
                              alt={item.filename}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                              }
                              className="w-full h-full object-cover bg-zinc-100 dark:bg-zinc-900"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-500 dark:text-zinc-400">
                              <ImageIcon className="w-8 h-8 mb-2" />
                              <span className="text-xs font-mono break-all">{item.filename}</span>
                            </div>
                          )}
                        </div>

                        <div className="p-4 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                            <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                              {item.qualityLabel}
                            </span>
                            <span className="font-medium">
                              {item.type === 'video' ? t.mediaTypeVideo : t.mediaTypePhoto}
                            </span>
                          </div>

                          <motion.a
                            whileTap={{ scale: 0.98 }}
                            href={downloadHref}
                            download={item.filename}
                            onClick={() => recordGlobalDownload(1)}
                            className="btn-shimmer inline-flex items-center justify-center gap-2 w-full px-4 py-3 min-h-[44px] text-sm font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] rounded-xl transition-all whitespace-nowrap shadow-xs"
                          >
                            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{item.type === 'video' ? t.downloadVideo : t.downloadPhoto}</span>
                          </motion.a>

                          <motion.button
                            type="button"
                            whileTap={sharingId === item.id ? undefined : { scale: 0.98 }}
                            disabled={sharingId === item.id}
                            aria-busy={sharingId === item.id}
                            onClick={() => void handleShareMedia(item, result)}
                            className={`inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-80 disabled:cursor-wait ${
                              sharedId === item.id
                                ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70'
                                : 'text-teal-800 dark:text-teal-300 bg-teal-50/85 dark:bg-teal-500/12 hover:bg-teal-100/90 dark:hover:bg-teal-500/20 border-teal-200/90 dark:border-teal-500/35'
                            }`}
                          >
                            {sharingId === item.id ? (
                              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                            ) : sharedId === item.id ? (
                              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                            ) : (
                              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">
                              {sharingId === item.id
                                ? t.sharingMedia
                                : sharedId === item.id
                                  ? t.sharedBtn
                                  : t.shareMedia}
                            </span>
                          </motion.button>

                          {item.type === 'video' && thumbDownloadHref && (
                            <a
                              href={thumbDownloadHref}
                              download={item.filename.replace(/\.mp4$/i, '_cover.jpg')}
                              onClick={() => recordGlobalDownload(1)}
                              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 min-h-[40px] text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-500/10 hover:bg-amber-100/80 dark:hover:bg-amber-500/20 border border-amber-200/80 dark:border-amber-500/30 rounded-xl transition-colors whitespace-nowrap"
                            >
                              <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{t.downloadThumb}</span>
                            </a>
                          )}

                          <div className="grid grid-cols-2 gap-2">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-sky-700 dark:text-sky-300 bg-sky-50/80 dark:bg-sky-500/10 hover:bg-sky-100/80 dark:hover:bg-sky-500/20 border border-sky-200/80 dark:border-sky-500/30 rounded-lg transition-colors whitespace-nowrap"
                            >
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{t.openOriginal}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyText(item.url, item.id)}
                              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                                copiedId === item.id
                                  ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70'
                                  : 'text-violet-700 dark:text-violet-300 bg-violet-50/80 dark:bg-violet-500/10 hover:bg-violet-100/80 dark:hover:bg-violet-500/20 border-violet-200/80 dark:border-violet-500/30'
                              }`}
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              )}
                              <span className="truncate">
                                {copiedId === item.id ? t.copiedBtn : t.copyMediaUrl}
                              </span>
                            </button>
                          </div>
                        </div>
                          </motion.article>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Recent History */}
          <div className="mt-10 pt-8 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.historyTitle}
              </h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory(clearHistoryStorage())}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.clearHistory}</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{t.emptyHistory}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {history.map((entry, idx) => (
                  <motion.button
                    key={entry.id}
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.2) }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleLoadHistoryItem(entry)}
                    className="flex items-center gap-3 p-3 text-left border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/70 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm transition-colors cursor-pointer min-w-0"
                  >
                    <div className="w-11 h-11 rounded-md bg-zinc-200 dark:bg-zinc-800 overflow-hidden shrink-0 flex items-center justify-center text-zinc-500 dark:text-zinc-400">
                      {entry.thumbnailUrl && !failedHistoryThumbs[entry.id] ? (
                        <img
                          src={buildProxyPreviewUrl(
                            entry.thumbnailUrl,
                            'thumb.jpg',
                            'server-graphql'
                          )}
                          alt={entry.authorHandle || entry.kind}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedHistoryThumbs((prev) => ({ ...prev, [entry.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Film className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {entry.authorHandle || entry.sourceUrl}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono truncate tabular-nums">
                        {entry.kind} · {entry.items.length}{' '}
                        {entry.items.length === 1 ? t.fileSingular : t.filePlural}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }
);

ExtractorWorkspace.displayName = 'ExtractorWorkspace';
