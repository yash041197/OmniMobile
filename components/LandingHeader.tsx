import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from './Button';
import styles from './LandingHeader.module.css';
import { useAuth } from '../helpers/useAuth';
import { APP_NAME_SHORT } from '../helpers/branding';

export const LandingHeader = () => {
  const { authState } = useAuth();

  const handleSmoothScroll = (event: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    event.preventDefault();
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      const headerHeight = 96; // 6rem in pixels
      const targetPosition = targetElement.offsetTop - headerHeight;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <img 
            src="https://assets.floot.app/512b2b5f-3423-455b-8671-00c2925023d9/cdcb71f5-124d-45c4-8930-f5aeb13f690a.jpg" 
            alt={`${APP_NAME_SHORT} Logo`} 
            className={styles.logoIcon} 
          />
          <span className={styles.logoText}>{APP_NAME_SHORT}</span>
        </Link>
        <nav className={styles.nav}>
          <a 
            href="#features" 
            className={styles.navLink}
            onClick={(e) => handleSmoothScroll(e, 'features')}
          >
            Features
          </a>
          <a 
            href="#how-it-works" 
            className={styles.navLink}
            onClick={(e) => handleSmoothScroll(e, 'how-it-works')}
          >
            How It Works
          </a>
          <Link to="/waitlist" className={styles.navLink}>
            Join Waitlist
          </Link>
        </nav>
        <div className={styles.actions}>
          {authState.type === 'authenticated' ? (
            <Button asChild size="lg" className={styles.ctaButton}>
              <Link to="/dashboard">Go to Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild className={styles.loginButton}>
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild size="lg" className={styles.ctaButton}>
                <Link to="/waitlist">Join the Waitlist</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};