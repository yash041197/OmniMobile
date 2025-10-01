import React, { useEffect, useRef } from 'react';
import { LandingHeader } from '../components/LandingHeader';
import { LandingFooter } from '../components/LandingFooter';
import styles from './about.module.css';
import { Bot, Target, Users, Sparkles, Zap } from 'lucide-react';

const AboutPage = () => {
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
      element.style.setProperty('--animation-delay', `${index * 0.15}s`);
      observer.observe(element);
    });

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
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <>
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
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <main className={styles.mainContent}>
          <div className={styles.contentContainer}>
            <header className={`${styles.header} ${styles.animateOnScroll}`}>
              <h1 className={styles.title}>
                Simplifying <span className={styles.gradientText}>Complexity</span>, 
                One Task at a <span className={styles.highlightText}>Time</span>
              </h1>
              <p className={styles.subtitle}>
                OmniPA was born from a simple idea: technology should work for you, not the other way around. We're dedicated to building an intelligent assistant that understands your needs and proactively helps you achieve your goals.
              </p>
            </header>

            <section className={`${styles.section} ${styles.animateOnScroll}`}>
              <div className={styles.sectionCard}>
                <div className={styles.sectionIcon}>
                  <Target />
                  <div className={styles.iconGlow}></div>
                </div>
                <div className={styles.sectionContent}>
                  <h2 className={styles.sectionTitle}>Our Mission</h2>
                  <p className={styles.sectionText}>
                    Our mission is to empower individuals to lead more organized, productive, and fulfilling lives by providing a seamless, AI-driven personal assistant. We aim to automate the mundane, clarify objectives, and offer insightful guidance, giving you back the time and mental space to focus on what truly matters.
                  </p>
                </div>
              </div>
            </section>

            <section className={`${styles.section} ${styles.animateOnScroll}`}>
              <div className={styles.sectionCard}>
                <div className={styles.sectionIcon}>
                  <Bot />
                  <div className={styles.iconGlow}></div>
                </div>
                <div className={styles.sectionContent}>
                  <h2 className={styles.sectionTitle}>Our Story</h2>
                  <p className={styles.sectionText}>
                    Founded by a team of developers, designers, and AI enthusiasts, OmniPA started as a project to solve our own daily struggles with managing tasks, goals, and information overload. We realized that existing productivity tools were often fragmented and required significant manual effort. We envisioned a single, cohesive platform that could intelligently connect the dots between different aspects of life, from planning your day to tracking long-term aspirations.
                  </p>
                </div>
              </div>
            </section>

            <section className={`${styles.section} ${styles.animateOnScroll}`}>
              <div className={styles.sectionCard}>
                <div className={styles.sectionIcon}>
                  <Users />
                  <div className={styles.iconGlow}></div>
                </div>
                <div className={styles.sectionContent}>
                  <h2 className={styles.sectionTitle}>Our Team</h2>
                  <p className={styles.sectionText}>
                    We are a passionate, remote-first team of innovators united by a common goal. Our culture is built on collaboration, curiosity, and a relentless focus on the user. We believe in building not just a product, but a companion that grows and learns with you.
                  </p>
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

export default AboutPage;