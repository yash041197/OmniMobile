import React, { useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { LandingHeader } from '../components/LandingHeader';
import { LandingFooter } from '../components/LandingFooter';
import styles from './careers.module.css';
import { Sparkles, Zap, Users, Briefcase } from 'lucide-react';

const CareersPage = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);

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
      element.style.setProperty('--animation-delay', `${index * 0.2}s`);
      observer.observe(element);
    });

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.1 + (index * 0.05);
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
        <title>Careers | OmniPA</title>
        <meta
          name="description"
          content="Join the OmniPA team and help us build the future of personal assistance. Explore open positions and our company culture."
        />
      </Helmet>
      <div ref={pageRef} className={styles.pageWrapper}>
        <LandingHeader />
        
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <Briefcase />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Users />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}>
            <Sparkles />
          </div>
          <div className={`${styles.floatingElement} ${styles.element4}`}>
            <Zap />
          </div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <main className={styles.mainContent}>
          <div className={styles.contentContainer}>
            <div className={`${styles.comingSoon} ${styles.animateOnScroll}`}>
              <div className={styles.iconWrapper}>
                <Briefcase className={styles.mainIcon} />
                <div className={styles.iconGlow}></div>
              </div>
              <h1 className={styles.title}>
                Join Our <span className={styles.gradientText}>Team</span>
              </h1>
              <div className={styles.comingSoonBadge}>
                <Sparkles className={styles.badgeIcon} />
                <span>Coming Soon</span>
              </div>
              <p className={styles.description}>
                We're building an exceptional team to create the future of personal productivity. 
                Amazing career opportunities are on the way.
              </p>
              <div className={styles.floatingCards}>
                <div className={styles.floatingCard}>
                  <div className={styles.cardIcon}>🚀</div>
                  <div className={styles.cardContent}>
                    <h3>Innovation</h3>
                    <p>Cutting-edge technology</p>
                  </div>
                </div>
                <div className={styles.floatingCard}>
                  <div className={styles.cardIcon}>🌍</div>
                  <div className={styles.cardContent}>
                    <h3>Remote First</h3>
                    <p>Work from anywhere</p>
                  </div>
                </div>
                <div className={styles.floatingCard}>
                  <div className={styles.cardIcon}>💡</div>
                  <div className={styles.cardContent}>
                    <h3>Growth</h3>
                    <p>Continuous learning</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <LandingFooter />
      </div>
    </>
  );
};

export default CareersPage;