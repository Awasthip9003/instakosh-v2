import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { COPY, type Language } from '../i18n/copy';
import { BrandWordmark } from './BrandWordmark';

interface QRInstallSheetProps {
  lang: Language;
  onInstalled: () => void;
}

export function QRInstallSheet({ lang, onInstalled }: QRInstallSheetProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [open, setOpen] = useState(false);
  const [installing, setInstalling] = useState(false);
  const t = COPY[lang].qrInstallSheet;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('install') === '1') {
      params.delete('install');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      try {
        window.history.replaceState({}, '', nextUrl);
      } catch {
        // Ignore history API restrictions
      }
      if (!isInstalled) {
        setOpen(true);
      }
    }
  }, [isInstalled]);

  useEffect(() => {
    if (isInstalled && open) {
      setOpen(false);
    }
  }, [isInstalled, open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleInstallNow = async () => {
    if (installing || !isInstallable) return;
    setInstalling(true);
    try {
      const accepted = await install();
      if (accepted) {
        setOpen(false);
        onInstalled();
      }
    } finally {
      setInstalling(false);
    }
  };

  return (
    <AnimatePresence>
      {open && !isInstalled && (
        <motion.div
          key="qr-install-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-indigo-950/65 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-install-title"
          onClick={() => setOpen(false)}
        >
          <motion.div
            key="qr-install-card"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 27, mass: 0.9 }}
            className="w-full sm:max-w-md flex flex-col bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-[0_28px_80px_-20px_rgba(225,29,72,0.38)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="h-1 w-full shrink-0 bg-gradient-to-r from-[#E11D48] via-[#F97316] to-[#7C3AED] animate-accent-bar"
            />

            <div className="relative bg-gradient-to-br from-[#881337] via-[#9D174D] to-[#4C1D95] text-white p-5 sm:p-6 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:18px_18px]"
              />

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.closeLabel}
                className="absolute top-3.5 right-3.5 z-10 inline-flex items-center justify-center w-10 h-10 min-w-[44px] min-h-[44px] rounded-xl text-rose-100/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="relative flex items-center gap-3.5 pr-10">
                <div className="p-[2px] rounded-2xl bg-gradient-to-br from-rose-400 via-amber-300 to-violet-400 shrink-0 shadow-md">
                  <img
                    src="/pwa-192x192.png"
                    alt="InstaKosh"
                    className="w-14 h-14 rounded-[14px] bg-white object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-rose-100/90 leading-snug">
                    {t.kicker}
                  </p>
                  <h2
                    id="qr-install-title"
                    className="font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-snug"
                  >
                    {t.title}
                  </h2>
                  <div className="mt-0.5 text-xs font-extrabold">
                    <BrandWordmark />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-6 space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {t.subtitle}
              </p>

              {isInstallable ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  disabled={installing}
                  onClick={() => void handleInstallNow()}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] rounded-xl transition-all whitespace-nowrap shadow-sm shadow-rose-500/25 cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{installing ? t.installingBtn : t.installNowBtn}</span>
                </motion.button>
              ) : isIOS ? (
                <div className="p-4 rounded-xl bg-rose-50/75 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#E11D48] dark:text-rose-300">
                    <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Safari · Add to Home Screen</span>
                  </div>
                  <ol className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed list-decimal list-inside">
                    <li>{t.iosStep1}</li>
                    <li>{t.iosStep2}</li>
                  </ol>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-700/50 text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                  {t.browserHint}
                </div>
              )}

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                {t.continueWebBtn}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
