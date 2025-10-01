import React, { useEffect, useRef } from 'react';
import { Clock, Target, Shield } from 'lucide-react';
import styles from './LandingBenefits.module.css';
import { APP_NAME_SHORT } from '../helpers/branding';

type LandingBenefitsProps = {
  className?: string;
};

export const LandingBenefits = ({ className }: LandingBenefitsProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const cards = cardsRef.current;

    if (!section || !cards) return;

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

    // Observe cards for staggered animations
    const cardElements = cards.querySelectorAll(`.${styles.benefitCard}`);
    cardElements.forEach((card, index) => {
      const element = card as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.15}s`);
      observer.observe(element);
    });

    // Observe section title
    const title = section.querySelector(`.${styles.sectionTitle}`);
    if (title) observer.observe(title);

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const windowHeight = window.innerHeight;

      // Check if section is in viewport
      if (scrollY + windowHeight > sectionTop && scrollY < sectionTop + sectionHeight) {
        const progress = (scrollY + windowHeight - sectionTop) / (sectionHeight + windowHeight);
        const parallaxOffset = (progress - 0.5) * 30;
        
        cardElements.forEach((card, index) => {
          const element = card as HTMLElement;
          const speed = 0.5 + (index * 0.1);
          const yOffset = parallaxOffset * speed;
          element.style.transform = `translate3d(0, ${yOffset}px, 0)`;
        });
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

    // Cursor following effect
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const sectionRect = section.getBoundingClientRect();
      
      if (clientY >= sectionRect.top && clientY <= sectionRect.bottom) {
        const x = ((clientX - sectionRect.left) / sectionRect.width) * 100;
        const y = ((clientY - sectionRect.top) / sectionRect.height) * 100;
        
        section.style.setProperty('--mouse-x', `${x}%`);
        section.style.setProperty('--mouse-y', `${y}%`);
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
    <section ref={sectionRef} className={`${styles.benefitsSection} ${className || ''}`}>
      {/* Glass Morphism Overlay */}
      <div className={styles.glassOverlay}></div>
      
      {/* Floating Background Elements */}
      <div className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}></div>
        <div className={`${styles.floatingElement} ${styles.element2}`}></div>
        <div className={`${styles.floatingElement} ${styles.element3}`}></div>
      </div>

      <div className={styles.sectionContent}>
        <h2 className={`${styles.sectionTitle} ${styles.animateOnScroll}`}>
          Why Choose <span className={styles.gradientText}>{APP_NAME_SHORT}</span>?
        </h2>
        
        <div ref={cardsRef} className={styles.benefitsGrid}>
          <div className={`${styles.benefitCard} ${styles.animateOnScroll}`}>
            <div className={styles.benefitIcon}>
              <Clock size={24} />
            </div>
            <h3 className={styles.benefitTitle}>Reclaim 2+ Hours Daily</h3>
            <p className={styles.benefitDescription}>
              Stop falling behind on what matters. Our AI automation handles the busy work so you can focus on your goals and get ahead of life.
            </p>
            <div className={styles.cardGlow}></div>
          </div>

          <div className={`${styles.benefitCard} ${styles.animateOnScroll}`}>
            <div className={styles.benefitIcon}>
              <Target size={24} />
            </div>
            <h3 className={styles.benefitTitle}>Stop App Juggling Forever</h3>
            <p className={styles.benefitDescription}>
              End the chaos of switching between calendars, to-do lists, and notes. One unified workspace brings peace to your digital life.
            </p>
            <div className={styles.cardGlow}></div>
          </div>

          <div className={`${styles.benefitCard} ${styles.animateOnScroll}`}>
            <div className={styles.benefitIcon}>
              <Shield size={24} />
            </div>
            <h3 className={styles.benefitTitle}>Feel Calm & In Control</h3>
            <p className={styles.benefitDescription}>
              Say goodbye to overwhelm and scattered thoughts. Stay ahead of your commitments with AI that learns your patterns and keeps you organized.
            </p>
            <div className={styles.cardGlow}></div>
          </div>
        </div>
      </div>
    </section>
  );
};