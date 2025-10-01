import React, { useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { LandingHeader } from '../components/LandingHeader';
import { LandingFooter } from '../components/LandingFooter';
import { TermsOfServiceContent } from '../components/TermsOfServiceContent';
import { Sparkles, Zap, Shield, FileText } from 'lucide-react';
import styles from './terms.module.css';

const TermsPage = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!page || !floatingElements) return;

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.2 + (index * 0.1);
        const yOffset = scrollY * speed;
        element.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      });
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

    // Cursor following effect
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const pageRect = page.getBoundingClientRect();
      
      if (clientY >= pageRect.top && clientY <= pageRect.bottom) {
        const x = ((clientX - pageRect.left) / pageRect.width) * 100;
        const y = ((clientY - pageRect.top) / pageRect.height) * 100;
        
        page.style.setProperty('--mouse-x', `${x}%`);
        page.style.setProperty('--mouse-y', `${y}%`);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Cleanup
    return () => {
      window.removeEventListener('scroll', optimizedScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>Terms of Service | OmniPA</title>
        <meta
          name="description"
          content="Read the comprehensive OmniPA Terms of Service to understand the rules, guidelines, and legal agreements for using our AI-powered personal assistant application."
        />
        <meta
          name="keywords"
          content="OmniPA, terms of service, legal, user agreement, privacy, AI assistant, personal productivity"
        />
        <meta property="og:title" content="Terms of Service | OmniPA" />
        <meta
          property="og:description"
          content="Comprehensive Terms of Service for OmniPA - Your AI-Powered Personal Assistant"
        />
        <meta property="og:type" content="website" />
      </Helmet>
      <div ref={pageRef} className={styles.pageWrapper}>
        <LandingHeader />
        
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <Shield />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <FileText />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}>
            <Sparkles />
          </div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
          <div className={`${styles.floatingElement} ${styles.element6}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <main className={styles.mainContent}>
          <TermsOfServiceContent className={styles.termsContent} />
        </main>
        
        <LandingFooter />
      </div>
    </>
  );
};

export default TermsPage;