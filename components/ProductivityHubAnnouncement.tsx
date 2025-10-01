import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Rocket, X } from 'lucide-react';
import { useFeatureFlags, FEATURE_FLAGS } from '../helpers/useFeatureFlags';
import { Button } from './Button';
import styles from './ProductivityHubAnnouncement.module.css';

const LOCAL_STORAGE_KEY = 'productivityHubAnnouncementDismissed';

export const ProductivityHubAnnouncement = ({ className }: { className?: string }) => {
  const { isFeatureEnabled } = useFeatureFlags();
  const [isVisible, setIsVisible] = useState(false);

  const isProductivityHubEnabled = isFeatureEnabled(FEATURE_FLAGS.PRODUCTIVITY_HUB);

  useEffect(() => {
    if (!isProductivityHubEnabled) {
      setIsVisible(false);
      return;
    }

    try {
      const dismissed = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (dismissed !== 'true') {
        setIsVisible(true);
      }
    } catch (error) {
      console.error('Failed to access localStorage:', error);
      // If localStorage is not available, show the banner by default
      setIsVisible(true);
    }
  }, [isProductivityHubEnabled]);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, 'true');
    } catch (error) {
      console.error('Failed to write to localStorage:', error);
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className={`${styles.banner} ${className || ''}`}>
      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          <Rocket size={24} />
        </div>
        <div className={styles.textWrapper}>
          <h3 className={styles.title}>Introducing the new Productivity Hub!</h3>
          <p className={styles.description}>
            A unified space to manage your goals, calendar, and more.
          </p>
        </div>
      </div>
      <div className={styles.actions}>
        <Button asChild size="sm">
          <Link to="/productivity">Try it now</Link>
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
        >
          <X size={16} />
        </Button>
      </div>
    </div>
  );
};