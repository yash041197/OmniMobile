import React, { useEffect, useRef } from 'react';
import { ArrowRight, Clock, Target, Smile } from 'lucide-react';
import styles from './TransformationPromiseSection.module.css';

export const TransformationPromiseSection = () => {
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
    const cardElements = cards.querySelectorAll(`.${styles.transformationCard}`);
    cardElements.forEach((card, index) => {
      const element = card as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.2}s`);
      observer.observe(element);
    });

    // Observe heading elements
    const title = section.querySelector(`.${styles.title}`);
    const subtitle = section.querySelector(`.${styles.subtitle}`);
    if (title) observer.observe(title);
    if (subtitle) observer.observe(subtitle);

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
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const transformations = [
    {
      icon: <Clock />,
      before: "Constantly behind, always stressed",
      after: "2+ hours back in your day, feeling ahead of the game"
    },
    {
      icon: <Target />,
      before: "Scattered across 10 different apps",
      after: "Everything organized in one intelligent workspace"
    },
    {
      icon: <Smile />,
      before: "Reacting to chaos, putting out fires",
      after: "Living with intention, building your dream life"
    }
  ];

  return (
    <section ref={sectionRef} className={styles.section}>
      {/* Glass Morphism Overlay */}
      <div className={styles.glassOverlay}></div>
      
      {/* Floating Background Elements */}
      <div className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}></div>
        <div className={`${styles.floatingElement} ${styles.element2}`}></div>
        <div className={`${styles.floatingElement} ${styles.element3}`}></div>
      </div>

      <div className={styles.container}>
        <div className={styles.content}>
          <h2 className={`${styles.title} ${styles.animateOnScroll}`}>Your Life, Simplified</h2>
          <p className={`${styles.subtitle} ${styles.animateOnScroll}`}>
            Imagine waking up knowing exactly what needs your attention, 
            with everything important handled automatically in the background.
          </p>

          <div ref={cardsRef} className={styles.transformationsGrid}>
            {transformations.map((transformation, index) => (
              <div key={index} className={`${styles.transformationCard} ${styles.animateOnScroll}`}>
                <div className={styles.transformationIcon}>
                  {transformation.icon}
                </div>
                <div className={styles.transformationContent}>
                  <div className={styles.beforeAfter}>
                    <div className={styles.before}>
                      <span className={styles.label}>Before:</span>
                      <p>{transformation.before}</p>
                    </div>
                    <ArrowRight className={styles.arrow} />
                    <div className={styles.after}>
                      <span className={styles.label}>After:</span>
                      <p>{transformation.after}</p>
                    </div>
                  </div>
                </div>
                <div className={styles.cardGlow}></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};