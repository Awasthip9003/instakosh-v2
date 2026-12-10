import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let earlyDeferredPrompt: BeforeInstallPromptEvent | null = null;
let earlyAppInstalled = false;
const promptSubscribers = new Set<() => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    earlyDeferredPrompt = e as BeforeInstallPromptEvent;
    promptSubscribers.forEach((notify) => notify());
  });

  window.addEventListener('appinstalled', () => {
    earlyAppInstalled = true;
    earlyDeferredPrompt = null;
    promptSubscribers.forEach((notify) => notify());
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => earlyDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState(() => {
    if (earlyAppInstalled) return true;
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  });
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      earlyAppInstalled ||
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const syncState = () => {
      setDeferredPrompt(earlyDeferredPrompt);
      if (earlyAppInstalled) {
        setIsInstalled(true);
      }
    };

    syncState();
    promptSubscribers.add(syncState);
    return () => {
      promptSubscribers.delete(syncState);
    };
  }, []);

  const install = async () => {
    const promptEvent = deferredPrompt || earlyDeferredPrompt;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      earlyAppInstalled = true;
      earlyDeferredPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      promptSubscribers.forEach((notify) => notify());
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!(deferredPrompt || earlyDeferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}
