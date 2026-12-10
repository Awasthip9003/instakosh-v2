import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, QrCode, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import QRCode from 'qrcode';
import { COPY, type Language } from '../i18n/copy';
import { BrandWordmark } from './BrandWordmark';

const LIVE_APP_URL = 'https://instagram-story-download.onrender.com';

interface QRCodeShareModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onNotify: (message: string) => void;
}

async function buildBrandedQrBlob(qrDataUrl: string, targetUrl: string): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('QR image load failed'));
    img.src = qrDataUrl;
  });

  const width = 640;
  const height = 740;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Crisp studio white background for effortless camera scanning
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Top rose-to-violet gradient accent bar
  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0, '#E11D48');
  grad.addColorStop(0.5, '#F97316');
  grad.addColorStop(1, '#7C3AED');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 12);

  // Header brand title
  ctx.fillStyle = '#1E1B4B';
  ctx.font = '700 34px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('InstaKosh', width / 2, 76);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Instagram Reels · Stories · Photos', width / 2, 108);

  // QR image
  const qrSize = 460;
  const qrX = (width - qrSize) / 2;
  const qrY = 142;
  ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

  // URL caption at bottom
  ctx.fillStyle = '#475569';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  const displayUrl = targetUrl.replace(/^https?:\/\//i, '');
  ctx.fillText(displayUrl, width / 2, 654);

  ctx.fillStyle = '#E11D48';
  ctx.font = '600 16px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Scan to install InstaKosh App', width / 2, 690);

  return await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export function QRCodeShareModal({
  open,
  lang,
  onClose,
  onNotify,
}: QRCodeShareModalProps) {
  const t = COPY[lang].qrModal;
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const targetUrl = `${LIVE_APP_URL}/?install=1`;

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    QRCode.toDataURL(targetUrl, {
      width: 440,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1E1B4B',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setQrDataUrl(dataUrl);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrDataUrl('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, targetUrl]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, onClose]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      onNotify(t.linkCopied);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify(targetUrl);
    }
  };

  const handleSavePng = async () => {
    if (!qrDataUrl) return;
    try {
      const blob = await buildBrandedQrBlob(qrDataUrl, targetUrl);
      const href = blob ? URL.createObjectURL(blob) : qrDataUrl;
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.download = 'instakosh-qr.png';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      if (blob) {
        window.setTimeout(() => URL.revokeObjectURL(href), 2000);
      }
      onNotify(t.savedToast);
    } catch {
      const anchor = document.createElement('a');
      anchor.href = qrDataUrl;
      anchor.download = 'instakosh-qr.png';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      onNotify(t.savedToast);
    }
  };

  const handleShareQr = async () => {
    if (sharing) return;

    const getErrorName = (err: unknown): string =>
      err && typeof err === 'object' && 'name' in err
        ? String((err as { name: unknown }).name)
        : '';

    const copyWithNotice = async () => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(targetUrl);
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        // Ignore clipboard errors
      }
      onNotify(t.shareFallbackCopied);
    };

    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      await copyWithNotice();
      return;
    }

    setSharing(true);
    try {
      if (qrDataUrl && typeof navigator.canShare === 'function') {
        const blob = await buildBrandedQrBlob(qrDataUrl, targetUrl);
        if (blob) {
          const qrFile = new File([blob], 'instakosh-qr.png', { type: 'image/png' });
          if (navigator.canShare({ files: [qrFile] })) {
            await navigator.share({
              files: [qrFile],
              title: 'InstaKosh',
              text: `${t.subtitle} ${targetUrl}`,
            });
            onNotify(t.sharedToast);
            return;
          }
        }
      }

      await navigator.share({
        title: 'InstaKosh',
        text: t.subtitle,
        url: targetUrl,
      });
      onNotify(t.sharedToast);
    } catch (err) {
      if (getErrorName(err) === 'AbortError') return;
      try {
        await navigator.share({
          title: 'InstaKosh',
          text: t.subtitle,
          url: targetUrl,
        });
        onNotify(t.sharedToast);
      } catch (urlErr) {
        if (getErrorName(urlErr) === 'AbortError') return;
        await copyWithNotice();
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="qr-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-indigo-950/65 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="qr-modal-card"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 330, damping: 28, mass: 0.9 }}
            className="w-full sm:max-w-md flex flex-col max-h-[92dvh] bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-[0_28px_80px_-20px_rgba(124,58,237,0.38)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Animated Accent Hairline */}
            <div
              aria-hidden="true"
              className="h-1 w-full shrink-0 bg-gradient-to-r from-[#7C3AED] via-[#E11D48] to-[#F97316] animate-accent-bar"
            />

            {/* Studio Gradient Header */}
            <div className="relative shrink-0 bg-gradient-to-br from-[#4C1D95] via-[#7C3AED] to-[#BE123C] text-white p-5 sm:p-6 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:18px_18px]"
              />

              <motion.button
                type="button"
                whileHover={{ rotate: 90, scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                onClick={onClose}
                aria-label={t.closeLabel}
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 inline-flex items-center justify-center w-10 h-10 min-w-[44px] min-h-[44px] rounded-xl text-rose-100/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>

              <div className="relative flex items-center gap-3.5 pr-10">
                <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 shadow-xs">
                  <QrCode className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-rose-100/90 leading-snug">
                    {t.kicker}
                  </p>
                  <h2
                    id="qr-modal-title"
                    className="font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-snug"
                  >
                    {t.title}
                  </h2>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-6 space-y-4 bg-white dark:bg-zinc-900">
              <p className="text-sm text-zinc-600 dark:text-zinc-300 text-center leading-relaxed">
                {t.subtitle}
              </p>

              {/* Scannable QR Frame */}
              <div className="flex flex-col items-center">
                <div className="p-[2px] rounded-2xl bg-gradient-to-br from-rose-500/45 via-amber-400/40 to-violet-500/45 shadow-[0_14px_34px_-14px_rgba(124,58,237,0.32)]">
                  <div className="bg-white rounded-[14px] p-4 flex flex-col items-center gap-2.5">
                    <div className="font-display text-sm font-extrabold tracking-tight">
                      <BrandWordmark />
                    </div>
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`${t.title} — ${targetUrl}`}
                        className="w-48 h-48 sm:w-52 sm:h-52 object-contain rounded-lg"
                      />
                    ) : (
                      <div className="w-48 h-48 sm:w-52 sm:h-52 rounded-lg skeleton-shimmer flex items-center justify-center">
                        <QrCode className="w-10 h-10 text-indigo-300" aria-hidden="true" />
                      </div>
                    )}
                    <p className="text-[11px] font-medium text-slate-500 text-center">
                      {t.scanCaption}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs font-mono text-zinc-600 dark:text-zinc-300 text-center break-all px-2">
                  {targetUrl}
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-1">
                <motion.button
                  type="button"
                  whileTap={sharing ? undefined : { scale: 0.98 }}
                  disabled={sharing}
                  aria-busy={sharing}
                  onClick={() => void handleShareQr()}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 w-full px-4 py-3 min-h-[44px] text-sm font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#DB2777] hover:from-[#BE123C] hover:to-[#BE185D] rounded-xl transition-all whitespace-nowrap shadow-xs cursor-pointer disabled:opacity-80"
                >
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.shareBtn}</span>
                </motion.button>

                <div className="grid grid-cols-2 gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => void handleSavePng()}
                    disabled={!qrDataUrl}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50/85 dark:bg-teal-500/12 hover:bg-teal-100/90 dark:hover:bg-teal-500/20 border border-teal-200/90 dark:border-teal-500/35 rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.savePngBtn}</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => void handleCopyUrl()}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                      copied
                        ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70'
                        : 'text-violet-700 dark:text-violet-300 bg-violet-50/80 dark:bg-violet-500/10 hover:bg-violet-100/80 dark:hover:bg-violet-500/20 border-violet-200/80 dark:border-violet-500/30'
                    }`}
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{copied ? t.linkCopied : t.copyLinkBtn}</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
