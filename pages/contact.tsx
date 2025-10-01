import React, { useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { LandingHeader } from '../components/LandingHeader';
import { LandingFooter } from '../components/LandingFooter';
import styles from './contact.module.css';
import { Sparkles, Zap, Mail } from 'lucide-react';

const ContactPage = () => {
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
        <title>Contact Us | OmniPA</title>
        <meta
          name="description"
          content="Get in touch with the OmniPA team for support, press inquiries, or general questions."
        />
      </Helmet>
      <div ref={pageRef} className={styles.pageWrapper}>
        <LandingHeader />
        
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <Mail />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Sparkles />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}>
            <Zap />
          </div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <main className={styles.mainContent}>
          <div className={styles.contentContainer}>
            <div className={`${styles.comingSoon} ${styles.animateOnScroll}`}>
              <div className={styles.iconWrapper}>
                <Mail className={styles.mainIcon} />
                <div className={styles.iconGlow}></div>
              </div>
              <h1 className={styles.title}>
                <span className={styles.gradientText}>Contact</span> Us
              </h1>
              <div className={styles.comingSoonBadge}>
                <Sparkles className={styles.badgeIcon} />
                <span>Coming Soon</span>
              </div>
              <p className={styles.description}>
                We're building something amazing for you to get in touch with us. 
                Stay tuned for our premium contact experience.
              </p>
              <div className={styles.floatingCards}>
                <div className={styles.floatingCard}>
                  <div className={styles.cardIcon}>📧</div>
                  <div className={styles.cardContent}>
                    <h3>Email Support</h3>
                    <p>Direct communication</p>
                  </div>
                </div>
                <div className={styles.floatingCard}>
                  <div className={styles.cardIcon}>💬</div>
                  <div className={styles.cardContent}>
                    <h3>Live Chat</h3>
                    <p>Real-time assistance</p>
                  </div>
                </div>
                <div className={styles.floatingCard}>
                  <div className={styles.cardIcon}>📞</div>
                  <div className={styles.cardContent}>
                    <h3>Phone Support</h3>
                    <p>Personal touch</p>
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

export default ContactPage;