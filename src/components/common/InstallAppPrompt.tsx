import React, { useState, useEffect } from 'react';
import { X, Export, PlusSquare } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const InstallAppPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    const isDismissed = sessionStorage.getItem('pwa_install_dismissed');
    if (isDismissed) return;

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const globalPrompt = (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent })
      .deferredPWAInstallPrompt;
    if (globalPrompt) {
      setDeferredPrompt(globalPrompt);
      setShowPrompt(true);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent }).deferredPWAInstallPrompt =
        promptEvent;
      setDeferredPrompt(promptEvent);
      setShowPrompt(true);
    };

    const customCaptureHandler = () => {
      const captured = (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent })
        .deferredPWAInstallPrompt;
      if (captured) {
        setDeferredPrompt(captured);
        setShowPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('pwa-prompt-captured', customCaptureHandler);

    window.addEventListener('appinstalled', () => {
      setShowPrompt(false);
      setDeferredPrompt(null);
      (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent }).deferredPWAInstallPrompt =
        undefined;
      toast.success('Studolink app installed successfully!');
    });

    const timer = setTimeout(() => {
      if (!isStandalone && !isDismissed) {
        setShowPrompt(true);
      }
    }, 1500);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('pwa-prompt-captured', customCaptureHandler);
      clearTimeout(timer);
    };
  }, []);

  const handleInstallClick = async () => {
    const promptToUse =
      deferredPrompt ||
      (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent }).deferredPWAInstallPrompt;

    if (promptToUse) {
      try {
        await promptToUse.prompt();
        const { outcome } = await promptToUse.userChoice;
        if (outcome === 'accepted') {
          setShowPrompt(false);
        }
        setDeferredPrompt(null);
        (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent }).deferredPWAInstallPrompt =
          undefined;
        return;
      } catch (err) {
        console.warn('Native install prompt error:', err);
      }
    }

    setShowGuideModal(true);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    sessionStorage.setItem('pwa_install_dismissed', 'true');
  };

  if (!showPrompt) return null;

  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname || 'studolink.imprince.me' : 'studolink.imprince.me';

  return (
    <>
      <aside
        aria-label="Install Application Banner"
        className="fixed top-3 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-[400px] z-[9999] pointer-events-auto"
      >
        <div className="flex items-center justify-between gap-3 bg-white/95 dark:bg-[#151921]/95 backdrop-blur-md border border-[#E5E7EB] dark:border-[#2A3240] rounded-full px-3.5 py-2 shadow-lg">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-full bg-[#F8F9FB] dark:bg-[#1C222D] flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src="/logo.png"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/logo.svg';
                }}
                alt="Studolink App"
                className="w-6 h-6 object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h4 className="font-display text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] leading-tight truncate">
                Install Studolink
              </h4>
              <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] truncate">{currentHost}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleInstallClick}
              className="px-4 py-1.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer"
            >
              Install
            </button>

            <button
              onClick={handleDismiss}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
              title="Dismiss"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" weight="bold" />
            </button>
          </div>
        </div>
      </aside>

      {showGuideModal && (
        <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center bg-[#0F172A]/50 dark:bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#232933] pb-3.5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F8F9FB] dark:bg-[#1C222D] flex items-center justify-center overflow-hidden">
                  <img
                    src="/logo.png"
                    alt="Logo"
                    className="w-6 h-6 object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/logo.svg';
                    }}
                  />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                    Install Studolink
                  </h3>
                  <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                    {isIOS ? 'iPhone / iPad Safari' : 'Android / Chrome Browser'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" weight="bold" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-xs text-[#475569] dark:text-[#9CA3AF]">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]">
                  <span className="w-5 h-5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <p>
                    Tap the <strong className="text-[#0F172A] dark:text-[#F3F4F6]">Share</strong> button{' '}
                    <Export className="w-3.5 h-3.5 inline text-[#0F766E] dark:text-[#2DD4BF] mx-0.5" weight="bold" />{' '}
                    in your Safari navigation bar.
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]">
                  <span className="w-5 h-5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <p>
                    Scroll down and tap{' '}
                    <strong className="text-[#0F172A] dark:text-[#F3F4F6]">&ldquo;Add to Home Screen&rdquo;</strong>{' '}
                    <PlusSquare className="w-3.5 h-3.5 inline text-[#0F766E] dark:text-[#2DD4BF] mx-0.5" weight="bold" />.
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]">
                  <span className="w-5 h-5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <p>
                    Tap <strong className="text-[#0F172A] dark:text-[#F3F4F6]">&ldquo;Add&rdquo;</strong> to place Studolink on your home screen.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-[#475569] dark:text-[#9CA3AF]">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]">
                  <span className="w-5 h-5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <p>
                    ब्राउज़र के ऊपर दायीं तरफ <strong className="text-[#0F172A] dark:text-[#F3F4F6]">3-डॉट्स (⋮)</strong> मेनू पर क्लिक करें।
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]">
                  <span className="w-5 h-5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <p>
                    <strong className="text-[#0F172A] dark:text-[#F3F4F6]">&ldquo;Install App&rdquo;</strong> या{' '}
                    <strong className="text-[#0F172A] dark:text-[#F3F4F6]">&ldquo;Add to Home screen&rdquo;</strong> विकल्प चुनें।
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]">
                  <span className="w-5 h-5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <p>
                    <strong className="text-[#0F172A] dark:text-[#F3F4F6]">Install</strong> पर टैप करें। Studolink ऐप तुरंत इंस्टॉल हो जाएगा।
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer"
            >
              समझ गया (Got It)
            </button>
          </div>
        </div>
      )}
    </>
  );
};
