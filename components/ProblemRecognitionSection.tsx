import React, { useEffect, useRef } from 'react';
import { Clock, Smartphone, Brain } from 'lucide-react';
import styles from './ProblemRecognitionSection.module.css';

export const ProblemRecognitionSection = () => {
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
    const cardElements = cards.querySelectorAll(`.${styles.struggleCard}`);
    cardElements.forEach((card, index) => {
      const element = card as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.15}s`);
      observer.observe(element);
    });

    // Observe section title and subtitle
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

  const struggles = [
    {
      icon: <Clock />,
      title: "Always Behind",
      description: "Your to-do list grows faster than you can check things off"
    },
    {
      icon: <Smartphone />,
      title: "App Overload", 
      description: "Juggling calendars, notes, reminders across 10 different apps"
    },
    {
      icon: <Brain />,
      title: "Mental Chaos",
      description: "Important things slip through the cracks while you're drowning in busy work"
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
          <h2 className={`${styles.title} ${styles.animateOnScroll}`}>The Daily Chaos Struggle</h2>
          <p className={`${styles.subtitle} ${styles.animateOnScroll}`}>
            Sound familiar? You're not alone. Millions of people are stuck in reaction mode, 
            constantly putting out fires instead of building the life they want.
          </p>
          
          <div ref={cardsRef} className={styles.strugglesGrid}>
            {struggles.map((struggle, index) => (
              <div key={index} className={`${styles.struggleCard} ${styles.animateOnScroll}`}>
                <div className={styles.struggleIcon}>
                  {struggle.icon}
                </div>
                <h3 className={styles.struggleTitle}>{struggle.title}</h3>
                <p className={styles.struggleDescription}>{struggle.description}</p>
                <div className={styles.cardGlow}></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};