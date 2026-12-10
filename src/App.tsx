import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ClipboardPaste,
  Clock,
  Film,
  Globe,
  Images,
  Moon,
  ShieldCheck,
  Sun,
  UserRound,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BrandWordmark } from './components/BrandWordmark';
import { CustomCursor } from './components/CustomCursor';
import { DeveloperProfileModal } from './components/DeveloperProfileModal';
import { ExtractorWorkspace, type ExtractorWorkspaceHandle } from './components/ExtractorWorkspace';
import { HeroParticleCanvas } from './components/HeroParticleCanvas';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QRInstallSheet } from './components/QRInstallSheet';
import { TotalDownloadsCounter } from './components/TotalDownloadsCounter';
import { useTheme } from './hooks/useTheme';
import { COPY, type Language } from './i18n/copy';

const HERO_IMAGE = '/src/assets/images/hero_media_studio_1796624731605.jpg';
const STEP_IMAGES = [
  '/src/assets/images/step_copy_instagram_link_1796706662429.jpg',
  '/src/assets/images/step_paste_instakosh_box_1796706663114.jpg',
  '/src/assets/images/step_save_hd_gallery_1796706662836.jpg',
] as const;

const FEATURE_ICONS = [Film, Clock, Images, ShieldCheck] as const;

export function App() {
  const [lang, setLang] = useState<Language>('mr');
  const { theme, setTheme } = useTheme();
  const [toast, setToast] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedStepImgs, setFailedStepImgs] = useState<Record<number, boolean>>({});
  const [developerModalOpen, setDeveloperModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const extractorRef = useRef<ExtractorWorkspaceHandle | null>(null);

  const t = COPY[lang];

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleThemeChange = (nextTheme: 'light' | 'dark') => {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
    showToast(nextTheme === 'dark' ? t.theme.toastDark : t.theme.toastLight);
  };

  const handleTopCta = async () => {
    await extractorRef.current?.pasteAndFetch();
    document.getElementById('downloader')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      <div
        id="top"
        className="min-h-screen flex flex-col bg-[#FAF9F7] dark:bg-zinc-950 text-[#111827] dark:text-zinc-100 transition-colors duration-200"
      >
        {/* Animated Accent Hairline + Strict 3-Zone Top Bar */}
        <header className="sticky top-0 z-40 bg-[#FAF9F7]/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-200">
          <div
            aria-hidden="true"
            className="h-0.5 w-full bg-gradient-to-r from-[#E11D48] via-[#F97316] to-[#DB2777] animate-accent-bar"
          />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
            <a
              href="#top"
              aria-label={t.brand}
              className="font-display text-xl sm:text-[1.35rem] font-extrabold tracking-tight whitespace-nowrap shrink-0 transition-opacity hover:opacity-95"
            >
              <BrandWordmark />
            </a>

            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400"
            >
              <a
                href="#downloader"
                className="hover:text-[#E11D48] dark:hover:text-rose-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.downloader}
              </a>
              <a
                href="#features"
                className="hover:text-[#EA580C] dark:hover:text-orange-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.features}
              </a>
              <a
                href="#how-to-use"
                className="hover:text-[#7C3AED] dark:hover:text-violet-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.howToUse}
              </a>
              <a
                href="#faq"
                className="hover:text-[#0D9488] dark:hover:text-teal-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.faq}
              </a>
              <motion.button
                type="button"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setDeveloperModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-500/12 via-amber-500/10 to-pink-500/12 hover:from-rose-500/20 hover:via-amber-500/15 hover:to-pink-500/20 text-[#E11D48] dark:text-rose-300 border border-rose-200/90 dark:border-rose-500/30 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
              >
                <UserRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.nav.developer}</span>
              </motion.button>
            </nav>

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setDeveloperModalOpen(true)}
                className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded-lg bg-gradient-to-r from-rose-500/12 via-amber-500/10 to-pink-500/12 hover:from-rose-500/20 hover:to-pink-500/20 text-[#E11D48] dark:text-rose-300 border border-rose-200/90 dark:border-rose-500/30 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
              >
                <UserRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.nav.developer}</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleTopCta}
                className="btn-shimmer inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs shadow-rose-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
              >
                <ClipboardPaste className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.topCta}</span>
              </motion.button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* Studio Hero Split with Particle Canvas & 3D Floating Card */}
          <section className="relative overflow-hidden py-6 sm:py-10 lg:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 studio-grid-bg opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
            />
            <HeroParticleCanvas />
            <motion.div
              aria-hidden="true"
              animate={{ x: [0, 22, 0], y: [0, -12, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[42rem] h-64 rounded-full bg-gradient-to-r from-rose-200/40 via-amber-100/35 to-pink-200/40 dark:from-rose-600/15 dark:via-amber-500/10 dark:to-pink-600/15 blur-3xl"
            />

            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-stretch">
                {/* Left Column */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-7 flex flex-col justify-between gap-5 lg:gap-8"
                >
                  <div className="space-y-3 sm:space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-[#BE123C] dark:text-rose-300">
                        {t.heroKicker}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <div
                          role="group"
                          aria-label={t.theme.switcherLabel}
                          className="inline-flex items-center gap-1 p-1 bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xs"
                        >
                          <button
                            type="button"
                            aria-pressed={theme === 'light'}
                            aria-label={t.theme.switchToLight}
                            onClick={() => handleThemeChange('light')}
                            className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48] ${
                              theme === 'light'
                                ? 'text-white'
                                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                            }`}
                          >
                            {theme === 'light' && (
                              <motion.span
                                layoutId="theme-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-md shadow-xs"
                              />
                            )}
                            <span className="relative z-10 inline-flex items-center gap-1.5">
                              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.theme.light}</span>
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={theme === 'dark'}
                            aria-label={t.theme.switchToDark}
                            onClick={() => handleThemeChange('dark')}
                            className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48] ${
                              theme === 'dark'
                                ? 'text-white'
                                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                            }`}
                          >
                            {theme === 'dark' && (
                              <motion.span
                                layoutId="theme-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-md shadow-xs"
                              />
                            )}
                            <span className="relative z-10 inline-flex items-center gap-1.5">
                              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.theme.dark}</span>
                            </span>
                          </button>
                        </div>

                        <div
                          role="group"
                          aria-label="Language Switcher"
                          className="inline-flex items-center gap-1 p-1 bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xs"
                        >
                          <button
                            type="button"
                            onClick={() => setLang('mr')}
                            className={`relative px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              lang === 'mr'
                                ? 'text-white'
                                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                            }`}
                          >
                            {lang === 'mr' && (
                              <motion.span
                                layoutId="lang-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 bg-gradient-to-r from-[#E11D48] to-[#DB2777] rounded-md shadow-xs"
                              />
                            )}
                            <span className="relative z-10">मराठी</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setLang('en')}
                            className={`relative px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              lang === 'en'
                                ? 'text-white'
                                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                            }`}
                          >
                            {lang === 'en' && (
                              <motion.span
                                layoutId="lang-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 bg-gradient-to-r from-[#E11D48] to-[#DB2777] rounded-md shadow-xs"
                              />
                            )}
                            <span className="relative z-10">English</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <h1
                      className="hero-gradient-text font-display font-bold tracking-tight leading-[1.14]"
                      style={{
                        fontSize: 'clamp(1.85rem, 4.1vw, 3.55rem)',
                        textWrap: 'balance',
                      }}
                    >
                      {t.heroTitle}
                    </h1>

                    <p className="text-sm sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                      {t.heroSubtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                    <motion.a
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      href="#downloader"
                      onClick={(e) => {
                        e.preventDefault();
                        handleTopCta();
                      }}
                      className="hidden sm:inline-flex btn-shimmer items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] rounded-xl transition-all whitespace-nowrap shadow-sm shadow-rose-500/20"
                    >
                      <span>{t.downloadAction}</span>
                    </motion.a>
                    <motion.a
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      href="#how-to-use"
                      className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 min-h-[44px] text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <span>{t.nav.howToUse}</span>
                    </motion.a>
                    <PWAInstallButton
                      lang={lang}
                      variant="hero"
                      onInstalled={() => showToast(t.pwa.installedToast)}
                    />
                  </div>
                </motion.div>

                {/* Right Column: 3D Floating Hero Studio Frame + Orbital Ring (Desktop) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden lg:block lg:col-span-5 relative"
                >
                  <div
                    aria-hidden="true"
                    className="orbital-ring pointer-events-none absolute top-1/2 left-1/2 w-[23rem] h-[23rem] rounded-full border border-dashed border-rose-400/35 dark:border-rose-500/30"
                  />
                  <div className="hero-card-3d group relative h-full min-h-[300px] rounded-2xl overflow-hidden border border-rose-200/70 dark:border-rose-500/25 bg-gradient-to-br from-[#881337] via-[#9D174D] to-[#4C1D95] shadow-[0_24px_60px_-20px_rgba(225,29,72,0.3)] dark:shadow-[0_24px_60px_-20px_rgba(225,29,72,0.4)]">
                    {!heroImgFailed ? (
                      <img
                        src={HERO_IMAGE}
                        alt="InstaKosh creator studio workspace"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#881337] via-[#9D174D] to-[#4C1D95] text-white">
                        <Globe className="w-8 h-8 text-amber-300 mb-2" />
                        <span className="font-display text-lg font-bold tracking-tight">
                          <BrandWordmark showUnderline={false} />
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#4C0519]/90 via-[#881337]/50 to-transparent text-white">
                      <p className="font-mono text-xs text-rose-100 tracking-tight transition-transform duration-300 group-hover:translate-x-1">
                        MP4 1080p · Original Audio · JPG Carousel
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Interactive Instagram Downloader Workspace */}
          <ExtractorWorkspace
            ref={extractorRef}
            lang={lang}
            onNotify={showToast}
          />

          {/* Core Capabilities Bento Grid */}
          <section
            id="features"
            className="py-16 border-t border-zinc-200 dark:border-zinc-800/80 bg-[#FAF9F7] dark:bg-zinc-950 transition-colors duration-200"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35 }}
                className="max-w-2xl mb-10"
              >
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
                  style={{ textWrap: 'balance' }}
                >
                  {t.featuresHeading}
                </h2>
                <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">{t.featuresLead}</p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {t.features.map((feat, idx) => {
                  const spanClass = idx === 0 || idx === 3 ? 'md:col-span-2' : 'md:col-span-1';
                  const isFeatured = idx === 0;
                  const Icon = FEATURE_ICONS[idx] ?? Film;
                  const cardTheme =
                    idx === 1
                      ? {
                          card: 'bg-white dark:bg-zinc-900/90 border-amber-200/75 dark:border-zinc-800 hover:border-amber-300 dark:hover:border-amber-500/40',
                          icon: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200/80 dark:border-amber-500/30 text-amber-600 dark:text-amber-400',
                          num: 'text-amber-700 dark:text-amber-400',
                        }
                      : idx === 2
                        ? {
                            card: 'bg-white dark:bg-zinc-900/90 border-sky-200/75 dark:border-zinc-800 hover:border-sky-300 dark:hover:border-sky-500/40',
                            icon: 'bg-sky-50 dark:bg-sky-500/15 border-sky-200/80 dark:border-sky-500/30 text-sky-600 dark:text-sky-400',
                            num: 'text-sky-700 dark:text-sky-400',
                          }
                        : {
                            card: 'bg-white dark:bg-zinc-900/90 border-teal-200/75 dark:border-zinc-800 hover:border-teal-300 dark:hover:border-teal-500/40',
                            icon: 'bg-teal-50 dark:bg-teal-500/15 border-teal-200/80 dark:border-teal-500/30 text-teal-600 dark:text-teal-400',
                            num: 'text-teal-700 dark:text-teal-400',
                          };

                  return (
                    <motion.article
                      key={feat.num}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.32, delay: idx * 0.07 }}
                      whileHover={{ y: -4 }}
                      className={`group relative overflow-hidden ${spanClass} p-6 sm:p-8 rounded-2xl border flex flex-col justify-between gap-6 transition-shadow duration-200 ${
                        isFeatured
                          ? 'bg-gradient-to-br from-[#9F1239] via-[#BE123C] to-[#6D28D9] dark:from-[#881337] dark:via-[#9D174D] dark:to-[#4C1D95] text-white border-rose-400/35 shadow-[0_18px_40px_-20px_rgba(225,29,72,0.45)] hover:shadow-[0_24px_50px_-18px_rgba(225,29,72,0.55)]'
                          : `${cardTheme.card} text-zinc-900 dark:text-zinc-100 hover:shadow-[0_14px_32px_-16px_rgba(24,24,27,0.14)] dark:hover:shadow-[0_14px_32px_-16px_rgba(0,0,0,0.6)]`
                      }`}
                    >
                      {isFeatured && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-amber-300/20 blur-3xl opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                        />
                      )}
                      <div className="relative space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                                isFeatured
                                  ? 'bg-white/15 border-white/25 text-amber-200'
                                  : cardTheme.icon
                              }`}
                            >
                              <Icon className="w-5 h-5" aria-hidden="true" />
                            </span>
                            <span
                              className={`font-mono text-xs font-semibold tabular-nums ${
                                isFeatured ? 'text-rose-100' : cardTheme.num
                              }`}
                            >
                              {feat.num}
                            </span>
                          </div>
                          <span
                            className={`text-xs font-medium ${
                              isFeatured ? 'text-rose-100' : 'text-zinc-500 dark:text-zinc-400'
                            }`}
                          >
                            {feat.meta}
                          </span>
                        </div>
                        <h3
                          className={`font-display text-xl font-semibold ${
                            isFeatured ? 'text-white' : 'text-zinc-900 dark:text-zinc-50'
                          }`}
                        >
                          {feat.title}
                        </h3>
                        <p
                          className={`text-sm sm:text-base leading-relaxed ${
                            isFeatured ? 'text-rose-50/95' : 'text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          {feat.desc}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Visual Step-by-Step How To Use Guide */}
          <section
            id="how-to-use"
            className="py-16 border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 transition-colors duration-200"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3 }}
                className="max-w-2xl mb-10"
              >
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
                  style={{ textWrap: 'balance' }}
                >
                  {t.howToHeading}
                </h2>
                <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">{t.howToLead}</p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {t.howToSteps.map((step, idx) => {
                  const stepImg = STEP_IMAGES[idx];
                  const imgBroken = failedStepImgs[idx];
                  return (
                    <motion.article
                      key={step.num}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.3, delay: idx * 0.08 }}
                      whileHover={{ y: -4 }}
                      className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-900 overflow-hidden flex flex-col shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-[0_16px_36px_-16px_rgba(24,24,27,0.14)] dark:hover:shadow-[0_16px_36px_-16px_rgba(0,0,0,0.6)] transition-all"
                    >
                      <div className="relative aspect-[4/3] bg-zinc-100 dark:bg-zinc-800 overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
                        {!imgBroken ? (
                          <img
                            src={stepImg}
                            alt={step.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedStepImgs((prev) => ({ ...prev, [idx]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-500 dark:text-zinc-400">
                            <span className="font-mono text-lg font-semibold text-[#E11D48] dark:text-rose-400">
                              {step.num}
                            </span>
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200 mt-1">
                              {step.title}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-5 sm:p-6 flex-1 flex flex-col gap-2.5 bg-white dark:bg-zinc-900">
                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border font-mono text-xs font-semibold tabular-nums shrink-0 transition-colors duration-200 ${
                              idx === 0
                                ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-[#E11D48] dark:text-rose-400 group-hover:bg-[#E11D48] group-hover:text-white group-hover:border-[#E11D48]'
                                : idx === 1
                                  ? 'bg-orange-50 dark:bg-orange-500/15 border-orange-200 dark:border-orange-500/30 text-orange-600 dark:text-orange-400 group-hover:bg-orange-600 group-hover:text-white group-hover:border-orange-600'
                                  : 'bg-violet-50 dark:bg-violet-500/15 border-violet-200 dark:border-violet-500/30 text-violet-600 dark:text-violet-400 group-hover:bg-violet-600 group-hover:text-white group-hover:border-violet-600'
                            }`}
                          >
                            {step.num.replace('.', '')}
                          </span>
                          <h3 className="font-display text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                            {step.title}
                          </h3>
                        </div>
                        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Interactive FAQ Accordion */}
          <section
            id="faq"
            className="py-16 border-t border-zinc-200 dark:border-zinc-800/80 bg-[#FAF9F7] dark:bg-zinc-950 transition-colors duration-200"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3 }}
                className="mb-10"
              >
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
                  style={{ textWrap: 'balance' }}
                >
                  {t.faqHeading}
                </h2>
                <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">{t.faqLead}</p>
              </motion.div>

              <div className="space-y-3">
                {t.faqs.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <motion.div
                      key={item.q}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.25, delay: idx * 0.05 }}
                      className={`rounded-2xl bg-white dark:bg-zinc-900 border overflow-hidden transition-colors ${
                        isOpen
                          ? 'border-rose-200 dark:border-rose-500/40 shadow-xs'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full px-5 py-4 min-h-[56px] flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
                      >
                        <span
                          className={`font-display text-sm sm:text-base font-semibold transition-colors ${
                            isOpen
                              ? 'text-[#BE123C] dark:text-rose-300'
                              : 'text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#E11D48] dark:text-rose-400' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-5 pb-4 pt-0 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed border-t border-zinc-100 dark:border-zinc-800">
                            <p className="pt-3">{item.a}</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Footer with Global Total Downloads Counter */}
        <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-10 transition-colors duration-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <TotalDownloadsCounter lang={lang} />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1">
                <a
                  href="#top"
                  aria-label={t.brand}
                  className="inline-block font-display text-lg sm:text-xl font-extrabold tracking-tight"
                >
                  <BrandWordmark />
                </a>
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-medium">
                  <span className="text-[#E11D48] dark:text-rose-400 font-semibold">
                    {t.footerCreditParts.prefix}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeveloperModalOpen(true)}
                    className="bg-gradient-to-r from-[#E11D48] via-[#EA580C] via-[#7C3AED] to-[#2563EB] dark:from-rose-400 dark:via-amber-300 dark:to-sky-400 bg-clip-text text-transparent font-bold hover:opacity-85 transition-opacity cursor-pointer text-left"
                  >
                    {t.footerCreditParts.name}
                  </button>
                  <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#0F766E] dark:text-teal-400 font-semibold">
                    {t.footerCreditParts.rights}
                  </span>
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.footerNote}</p>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <a
                  href="#downloader"
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap"
                >
                  {t.nav.downloader}
                </a>
                <a
                  href="#features"
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap"
                >
                  {t.nav.features}
                </a>
                <a
                  href="#how-to-use"
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap"
                >
                  {t.nav.howToUse}
                </a>
                <a
                  href="#faq"
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap"
                >
                  {t.nav.faq}
                </a>
                <motion.button
                  type="button"
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setDeveloperModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-gradient-to-r from-rose-500/12 via-amber-500/10 to-pink-500/12 hover:from-rose-500/20 hover:via-amber-500/15 hover:to-pink-500/20 text-[#E11D48] dark:text-rose-300 border border-rose-200/90 dark:border-rose-500/30 font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
                >
                  <UserRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.nav.developer}</span>
                </motion.button>
              </div>
            </div>
          </div>
        </footer>

        <DeveloperProfileModal
          open={developerModalOpen}
          lang={lang}
          onClose={() => setDeveloperModalOpen(false)}
          onNotify={showToast}
        />

        <QRInstallSheet lang={lang} onInstalled={() => showToast(t.pwa.installedToast)} />

        <OfflineIndicator lang={lang} />

        <AnimatePresence>
          {toast && (
            <motion.div
              key="toast-banner"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-5 right-5 z-[60] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#7C3AED] text-white text-xs font-semibold shadow-lg shadow-rose-500/25"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
