import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Mail, QrCode, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY, type Language } from '../i18n/copy';
import { QRCodeShareModal } from './QRCodeShareModal';

const DeveloperAnalyticsChart = lazy(() =>
  import('./DeveloperAnalyticsChart').then((mod) => ({ default: mod.DeveloperAnalyticsChart }))
);

const DEVELOPER_PHOTO = '/developer-photo.jpg';
const DEVELOPER_EMAIL = 'awasthip9003@gmail.com';
const DEVELOPER_INSTAGRAM_HANDLE = 'awasthip1567';
const DEVELOPER_GITHUB_HANDLE = 'Awasthip9003';

const MODAL_CONTENT_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.08,
      staggerChildren: 0.065,
    },
  },
};

const MODAL_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 26,
      mass: 0.85,
    },
  },
};

interface DeveloperProfileModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function DeveloperProfileModal({
  open,
  lang,
  onClose,
  onNotify,
}: DeveloperProfileModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const headerRef = useRef<HTMLDivElement | null>(null);

  const t = COPY[lang].developerProfile;

  useEffect(() => {
    if (!open) {
      setQrModalOpen(false);
      return;
    }

    setImgFailed(false);
    setSpotlight((prev) => ({ ...prev, active: false }));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !qrModalOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, qrModalOpen, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_EMAIL);
      setEmailCopied(true);
      onNotify(t.emailCopied);
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      onNotify(DEVELOPER_EMAIL);
    }
  };

  const handleHeaderMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = headerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <>
      <AnimatePresence>
        {open && (
        <motion.div
          key="developer-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-zinc-950/70 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="developer-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="developer-modal-card"
            initial={{ opacity: 0, y: 28, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 27, mass: 0.9 }}
            className="w-full sm:max-w-xl flex flex-col max-h-[92dvh] bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-[0_28px_80px_-20px_rgba(225,29,72,0.35)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Animated Accent Hairline */}
            <div
              aria-hidden="true"
              className="h-1 w-full shrink-0 bg-gradient-to-r from-[#E11D48] via-[#F97316] to-[#DB2777] animate-accent-bar"
            />

            {/* Studio Gradient Header with Ambient Mesh & Interactive Spotlight */}
            <div
              ref={headerRef}
              onMouseMove={handleHeaderMouseMove}
              onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
              className="relative shrink-0 bg-gradient-to-br from-[#881337] via-[#9D174D] to-[#4C1D95] text-white p-5 sm:p-6 overflow-hidden"
            >
              {/* Subtle Studio Dot Grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_top_right,black_25%,transparent_80%)]"
              />

              {/* Dual Ambient Studio Glows */}
              <motion.div
                aria-hidden="true"
                animate={{ x: [0, 18, 0], y: [0, -10, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -top-20 -right-14 w-60 h-60 rounded-full bg-rose-600/30 blur-3xl"
              />
              <motion.div
                aria-hidden="true"
                animate={{ x: [0, -14, 0], y: [0, 12, 0], scale: [1, 1.06, 1] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -bottom-24 -left-12 w-52 h-52 rounded-full bg-amber-500/15 blur-3xl"
              />

              {/* Pointer-Reactive Radial Spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: spotlight.active ? 1 : 0,
                  background: `radial-gradient(240px circle at ${spotlight.x}px ${spotlight.y}px, rgba(244, 63, 94, 0.22), transparent 72%)`,
                }}
              />

              <motion.button
                type="button"
                whileHover={{ rotate: 90, scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                onClick={onClose}
                aria-label={t.closeLabel}
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 inline-flex items-center justify-center w-10 h-10 min-w-[44px] min-h-[44px] rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>

              <div className="relative flex items-center gap-4 min-w-0">
                <motion.div
                  initial={{ opacity: 0, scale: 0.85, rotate: -3 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.05 }}
                  whileHover={{ scale: 1.06, rotate: 1.5 }}
                  className="p-[2px] rounded-2xl bg-gradient-to-br from-rose-500 via-amber-400/90 to-pink-500 shadow-[0_10px_28px_-6px_rgba(225,29,72,0.5)] shrink-0"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[14px] overflow-hidden bg-rose-950">
                    {!imgFailed ? (
                      <img
                        src={DEVELOPER_PHOTO}
                        alt={t.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover origin-[50%_26%] scale-[1.55]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-rose-950">
                        <User className="w-8 h-8 text-rose-200" />
                      </div>
                    )}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0 flex-1 space-y-1"
                >
                  <p className="pr-10 text-xs font-medium text-rose-100/85 leading-snug">
                    {t.kicker}
                  </p>
                  <h2
                    id="developer-modal-title"
                    className="pr-6 sm:pr-0 font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-snug"
                  >
                    {t.name}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium bg-gradient-to-r from-amber-200 via-rose-200 to-pink-200 bg-clip-text text-transparent leading-snug">
                    {t.role}
                  </p>
                </motion.div>
              </div>
            </div>

            {/* Scrollable Body with Choreographed Staggered Reveal */}
            <motion.div
              variants={MODAL_CONTENT_VARIANTS}
              initial="hidden"
              animate="visible"
              className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-6 space-y-5 bg-white dark:bg-zinc-900"
            >
              <motion.p
                variants={MODAL_ITEM_VARIANTS}
                className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed"
              >
                {t.bio}
              </motion.p>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-zinc-200 dark:border-zinc-800">
                {/* Email */}
                <motion.div
                  variants={MODAL_ITEM_VARIANTS}
                  className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors space-y-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {t.emailLabel}
                    </p>
                    <a
                      href={`mailto:${DEVELOPER_EMAIL}`}
                      className="block font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:text-[#E11D48] dark:hover:text-rose-400 transition-colors break-all"
                    >
                      {DEVELOPER_EMAIL}
                    </a>
                  </div>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                    <motion.a
                      whileHover={{ y: -2, scale: 1.01 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                      href={`mailto:${DEVELOPER_EMAIL}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 min-h-[44px] text-xs font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9] rounded-lg transition-all whitespace-nowrap shadow-xs"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.sendEmail}</span>
                    </motion.a>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.01 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                      onClick={handleCopyEmail}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 min-h-[44px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        emailCopied
                          ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70'
                          : 'text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border-transparent'
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {emailCopied ? (
                          <motion.span
                            key="check-icon"
                            initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy-icon"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex"
                          >
                            <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <span>{emailCopied ? t.emailCopied : t.copyEmail}</span>
                    </motion.button>
                  </div>
                </motion.div>

                {/* Instagram */}
                <motion.div
                  variants={MODAL_ITEM_VARIANTS}
                  className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {t.instagramLabel}
                    </p>
                    <a
                      href={`https://www.instagram.com/${DEVELOPER_INSTAGRAM_HANDLE}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:text-[#E11D48] dark:hover:text-rose-400 transition-colors"
                    >
                      @{DEVELOPER_INSTAGRAM_HANDLE}
                    </a>
                  </div>
                  <motion.a
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                    href={`https://www.instagram.com/${DEVELOPER_INSTAGRAM_HANDLE}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group btn-shimmer inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2 min-h-[44px] text-xs font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] rounded-lg transition-all whitespace-nowrap shrink-0 shadow-xs"
                  >
                    <span>{t.openProfile}</span>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.a>
                </motion.div>

                {/* GitHub */}
                <motion.div
                  variants={MODAL_ITEM_VARIANTS}
                  className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {t.githubLabel}
                    </p>
                    <a
                      href={`https://github.com/${DEVELOPER_GITHUB_HANDLE}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:text-[#E11D48] dark:hover:text-rose-400 transition-colors"
                    >
                      github.com/{DEVELOPER_GITHUB_HANDLE}
                    </a>
                  </div>
                  <motion.a
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                    href={`https://github.com/${DEVELOPER_GITHUB_HANDLE}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2 min-h-[44px] text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.openProfile}</span>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.a>
                </motion.div>
                {/* Share via QR Code */}
                <motion.div
                  variants={MODAL_ITEM_VARIANTS}
                  className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {t.qrLabel}
                    </p>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                      {t.qrSubtitle}
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                    onClick={() => setQrModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2 min-h-[44px] text-xs font-semibold text-teal-800 dark:text-teal-200 bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-500/20 dark:to-emerald-500/20 hover:from-teal-100 hover:to-emerald-100 dark:hover:from-teal-500/30 dark:hover:to-emerald-500/30 border border-teal-200 dark:border-teal-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#0D9488] dark:text-teal-300 shrink-0" aria-hidden="true" />
                    <span>{t.showQrBtn}</span>
                  </motion.button>
                </motion.div>
              </div>

              <motion.div variants={MODAL_ITEM_VARIANTS}>
                <Suspense
                  fallback={
                    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                      <div className="h-5 w-44 rounded skeleton-shimmer" />
                      <div className="h-[205px] w-full rounded-xl skeleton-shimmer" />
                    </div>
                  }
                >
                  <DeveloperAnalyticsChart lang={lang} active={open} />
                </Suspense>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    <QRCodeShareModal
      open={qrModalOpen}
      lang={lang}
      onClose={() => setQrModalOpen(false)}
      onNotify={onNotify}
    />
    </>
  );
}

