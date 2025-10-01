import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import styles from './LandingFooter.module.css';
import { useAuth } from '../helpers/useAuth';
import { APP_NAME_SHORT } from '../helpers/branding';

export const LandingFooter = () => {
  const { authState } = useAuth();
  const footerRef = useRef<HTMLElement>(null);
  const currentYear = new Date().getFullYear();
  
  const isAuthenticated = authState.type === 'authenticated';
  const pricingLink = isAuthenticated ? '/settings/subscription' : '/waitlist';

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    // Intersection Observer for scroll-triggered animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.animate);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe footer sections for staggered animations
    const animatedElements = footer.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((element, index) => {
      const el = element as HTMLElement;
      el.style.setProperty('--animation-delay', `${index * 0.1}s`);
      observer.observe(element);
    });

    // Subtle parallax effect
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const footerTop = footer.offsetTop;
      const footerHeight = footer.offsetHeight;
      const windowHeight = window.innerHeight;

      // Check if footer is in viewport
      if (scrollY + windowHeight > footerTop && scrollY < footerTop + footerHeight) {
        const progress = (scrollY + windowHeight - footerTop) / (footerHeight + windowHeight);
        const parallaxOffset = progress * 20;
        footer.style.transform = `translate3d(0, ${-parallaxOffset}px, 0)`;
      }
    };

    // Smooth scroll performance optimization
    let ticking = false;
    const optimizedScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', optimizedScroll, { passive: true });

    // Cleanup
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
    };
  }, []);

  return (
    <footer ref={footerRef} className={styles.footer}>
      {/* Glass Morphism Overlay */}
      <div className={styles.glassOverlay}></div>
      
      {/* Floating Background Elements */}
      <div className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}></div>
        <div className={`${styles.floatingElement} ${styles.element2}`}></div>
        <div className={`${styles.floatingElement} ${styles.element3}`}></div>
      </div>

      <div className={styles.container}>
        <div className={styles.mainContent}>
          <div className={`${styles.brand} ${styles.animateOnScroll}`}>
            <Link to="/" className={styles.logo}>
              <div className={styles.logoWrapper}>
                <img 
                  src="https://assets.floot.app/512b2b5f-3423-455b-8671-00c2925023d9/cdcb71f5-124d-45c4-8930-f5aeb13f690a.jpg" 
                  alt={`${APP_NAME_SHORT} Logo`} 
                  className={styles.logoIcon} 
                />
                <div className={styles.logoGlow}></div>
              </div>
              <span className={styles.logoText}>{APP_NAME_SHORT}</span>
            </Link>
            <p className={styles.tagline}>AI-Powered Personal Intelligence</p>
          </div>
          
          <div className={styles.linksGrid}>
            <div className={`${styles.linkColumn} ${styles.animateOnScroll}`}>
              <h4 className={styles.columnTitle}>Product</h4>
              <Link to="/#features" className={styles.footerLink}>
                Features
              </Link>
              <Link to={pricingLink} className={styles.footerLink}>
                Pricing
              </Link>
            </div>
            
            <div className={`${styles.linkColumn} ${styles.animateOnScroll}`}>
              <h4 className={styles.columnTitle}>Company</h4>
              <Link to="/about" className={styles.footerLink}>
                About Us
              </Link>
              <Link to="/careers" className={styles.footerLink}>
                Careers
              </Link>
              <Link to="/contact" className={styles.footerLink}>
                Contact
              </Link>
            </div>
            
            <div className={`${styles.linkColumn} ${styles.animateOnScroll}`}>
              <h4 className={styles.columnTitle}>Legal</h4>
              <Link to="/privacy" className={styles.footerLink}>
                Privacy Policy
              </Link>
              <Link to="/terms" className={styles.footerLink}>
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
        
        <div className={`${styles.bottomBar} ${styles.animateOnScroll}`}>
          <p className={styles.copyright}>
            {currentYear} {APP_NAME_SHORT}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};