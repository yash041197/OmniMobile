import React, { useState, useEffect, useCallback } from 'react';
import { Button } from './Button';
import { ArrowDownToLine, Share, X } from 'lucide-react';
import styles from './PwaInstallPrompt.module.css';
import { useIsMobile } from '../helpers/useIsMobile';

// Define the BeforeInstallPromptEvent interface as it's not in standard TS lib
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const DISMISS_STORAGE_KEY = 'pwa_install_prompt_dismissed_at';
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

export const PwaInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'other'>('other');
  const isMobile = useIsMobile();

  const handleDismiss = useCallback(() => {
    setIsVisible(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, Date.now().toString());
    } catch (error) {
      console.error('Failed to write to localStorage:', error);
    }
  }, []);

  useEffect(() => {
    const checkDismissalStatus = () => {
      try {
        const dismissedAt = localStorage.getItem(DISMISS_STORAGE_KEY);
        if (dismissedAt && Date.now() - parseInt(dismissedAt, 10) < DISMISS_DURATION) {
          return true;
        }
      } catch (error) {
        console.error('Failed to read from localStorage:', error);
        return false;
      }
      return false;
    };

    if (checkDismissalStatus()) {
      return;
    }

    // Detect platform
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

    if (isStandalone) {
      return; // Don't show if already installed
    }

    if (isIOS) {
      setPlatform('ios');
      setIsVisible(true);
    } else {
      setPlatform('android');
      const handleBeforeInstallPrompt = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e as BeforeInstallPromptEvent);
        setIsVisible(true);
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

      return () => {
        window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      };
    }
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      if (outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
    } catch (error) {
      console.error('Error showing install prompt:', error);
    } finally {
      setDeferredPrompt(null);
      setIsVisible(false);
    }
  };

  if (!isVisible || !isMobile) {
    return null;
  }

  const renderContent = () => {
    if (platform === 'ios') {
      return (
        <>
          <div className={styles.content}>
            <h3 className={styles.title}>Install OmniPA</h3>
            <p className={styles.description}>
              For the best experience, add OmniPA to your Home Screen. Tap the <Share size={16} className={styles.inlineIcon} /> icon and then 'Add to Home Screen'.
            </p>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={handleDismiss} className={styles.closeButton}>
            <X size={18} />
          </Button>
        </>
      );
    }

    return (
      <>
        <div className={styles.content}>
          <h3 className={styles.title}>Install OmniPA</h3>
          <p className={styles.description}>Get our app for a faster, more integrated experience.</p>
        </div>
        <div className={styles.actions}>
          <Button variant="ghost" size="sm" onClick={handleDismiss}>
            Later
          </Button>
          <Button size="sm" onClick={handleInstallClick}>
            <ArrowDownToLine size={16} />
            Install
          </Button>
        </div>
      </>
    );
  };

  return (
    <div className={styles.promptContainer} role="dialog" aria-labelledby="pwa-install-title">
      {renderContent()}
    </div>
  );
};