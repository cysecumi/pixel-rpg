import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    nav.standalone === true
  );
}

export function registerServiceWorker(): void {
  if (typeof window === 'undefined') return;
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silent failure so game startup is never disrupted
      });
    });
  }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => isStandaloneMode());

  useEffect(() => {
    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const fullscreenQuery = window.matchMedia('(display-mode: fullscreen)');

    const syncMode = () => setIsStandalone(isStandaloneMode());

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      if (!isStandaloneMode()) {
        setDeferredPrompt(e as BeforeInstallPromptEvent);
      }
    };

    const onAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };

    syncMode();
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    standaloneQuery.addEventListener?.('change', syncMode);
    fullscreenQuery.addEventListener?.('change', syncMode);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
      standaloneQuery.removeEventListener?.('change', syncMode);
      fullscreenQuery.removeEventListener?.('change', syncMode);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } catch {
      // Ignore user/browser prompt errors
    } finally {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  return {
    canInstall: !isStandalone && deferredPrompt !== null,
    promptInstall,
  };
}
