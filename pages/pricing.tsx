import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { Sparkles, Zap } from 'lucide-react';

import { LandingHeader } from '../components/LandingHeader';
import { LandingFooter } from '../components/LandingFooter';
import { PricingHero } from '../components/PricingHero';
import { PricingGrid } from '../components/PricingGrid';
import { Button } from '../components/Button';
import { useAuth } from '../helpers/useAuth';
import styles from './pricing.module.css';

const PricingPage = () => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const { authState } = useAuth();
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);
  
  const isAuthenticated = authState.type === 'authenticated';
  const upgradeLink = isAuthenticated ? '/settings/subscription' : '/register';

  // Redirect unauthenticated users to waitlist during waitlist campaign phase
  if (!isAuthenticated) {
    return <Navigate to="/waitlist" replace />;
  }

  useEffect(() => {
    const page = pageRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!page || !floatingElements) return;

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

    // Observe content elements for staggered animations
    const animatedElements = page.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((el, index) => {
      const element = el as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.1}s`);
      observer.observe(element);
    });

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.15 + (index * 0.05);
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
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>Pricing - Choose Your Plan | OmniPA</title>
        <meta
          name="description"
          content="Choose the perfect OmniPA plan for your needs. Start with our free trial or upgrade to Pro, Family, or Business plans."
        />
        <meta name="keywords" content="OmniPA pricing, AI assistant plans, productivity app pricing, personal assistant subscription" />
        
        {/* Open Graph tags */}
        <meta property="og:title" content="Pricing - Choose Your Plan | OmniPA" />
        <meta property="og:description" content="Choose the perfect OmniPA plan for your needs. Start with our free trial or upgrade to Pro, Family, or Business plans." />
        <meta property="og:type" content="website" />
        
        {/* Twitter Card tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Pricing - Choose Your Plan | OmniPA" />
        <meta name="twitter:description" content="Choose the perfect OmniPA plan for your needs. Start with our free trial or upgrade to Pro, Family, or Business plans." />
      </Helmet>
      
      <div ref={pageRef} className={styles.pageWrapper}>
        <LandingHeader />
        
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <Sparkles />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Zap />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}></div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
          <div className={`${styles.floatingElement} ${styles.element6}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>
        
        <main className={styles.mainContent}>
          <div className={styles.contentContainer}>
            {/* Hero Section with Billing Toggle */}
            <PricingHero 
              billingPeriod={billingPeriod}
              setBillingPeriod={setBillingPeriod}
              className={styles.animateOnScroll}
            />

            {/* Pricing Cards Grid */}
            <PricingGrid 
              billingPeriod={billingPeriod}
              upgradeLink={upgradeLink}
              className={styles.animateOnScroll}
            />

            {/* FAQ or Additional Info */}
            <section className={`${styles.additionalInfo} ${styles.animateOnScroll}`}>
              <div className={styles.infoCard}>
                <h3>Questions about our plans?</h3>
                <p>
                  Start with our 14-day free trial to explore all features. No credit card required to get started. 
                  You can upgrade or downgrade anytime as your needs change.
                </p>
                <div className={styles.infoActions}>
                  <Button variant="outline" asChild>
                    <Link to="/contact">Contact Sales</Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link to="/about">Learn More</Link>
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </main>
        
        <LandingFooter />
      </div>
    </>
  );
};

export default PricingPage;