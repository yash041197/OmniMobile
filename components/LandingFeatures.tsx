import React, { useEffect, useRef } from 'react';
import {
  Target,
  BotMessageSquare,
  ShoppingCart,
  Plane,
  Smile,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import styles from './LandingFeatures.module.css';
import { APP_NAME_SHORT } from '../helpers/branding';

const features = [
  {
    icon: <Target />,
    title: 'Smart Goal Management',
    points: [
      'Break big goals into simple daily steps',
      'Track progress without overwhelm',
      'Get AI nudges to stay motivated',
    ],
  },
  {
    icon: <BotMessageSquare />,
    title: 'AI Chat Assistant',
    points: [
      'Like having Jarvis, but real',
      'Context-aware and instant responses',
      'Manage your day just by talking',
    ],
  },
  {
    icon: <ShoppingCart />,
    title: 'Smart Shopping Lists',
    points: [
      'Voice-to-text, never type again',
      'Auto-categorization saves hours',
      'Never forget items with smart reminders',
    ],
  },
  {
    icon: <Plane />,
    title: 'Travel Planning',
    points: [
      'Search flights and compare hotels instantly',
      'Build complete itineraries in minutes',
      'All bookings organized in one place',
    ],
  },
  {
    icon: <Smile />,
    title: 'Mood & Wellness',
    points: [
      'Track patterns to understand yourself better',
      'Get AI insights for building positive habits',
      'Take control of your mental wellness',
    ],
  },
  {
    icon: <Lock />,
    title: 'Secure & Private',
    points: [
      'Your data stays yours, always',
      'Enterprise-grade security for peace of mind',
      'Complete privacy without compromise',
    ],
  },
];

export const LandingFeatures = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;

    if (!section || !grid) return;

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
    const cardElements = grid.querySelectorAll(`.${styles.card}`);
    cardElements.forEach((card, index) => {
      const element = card as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.1}s`);
      observer.observe(element);
    });

    // Observe heading elements
    const heading = section.querySelector(`.${styles.heading}`);
    if (heading) observer.observe(heading);

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const windowHeight = window.innerHeight;

      // Check if section is in viewport
      if (scrollY + windowHeight > sectionTop && scrollY < sectionTop + sectionHeight) {
        const progress = (scrollY + windowHeight - sectionTop) / (sectionHeight + windowHeight);
        const parallaxOffset = (progress - 0.5) * 40;
        
        cardElements.forEach((card, index) => {
          const element = card as HTMLElement;
          const speed = 0.3 + (index % 2) * 0.2;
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

    // Cursor following effect for cards
    const handleMouseMove = (e: MouseEvent) => {
      cardElements.forEach((card) => {
        const element = card as HTMLElement;
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const rotateX = (y - centerY) / 10;
          const rotateY = (centerX - x) / 10;
          
          element.style.setProperty('--rotate-x', `${rotateX}deg`);
          element.style.setProperty('--rotate-y', `${rotateY}deg`);
          element.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
          element.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
        }
      });
    };

    const handleMouseLeave = () => {
      cardElements.forEach((card) => {
        const element = card as HTMLElement;
        element.style.setProperty('--rotate-x', '0deg');
        element.style.setProperty('--rotate-y', '0deg');
      });
    };

    section.addEventListener('mousemove', handleMouseMove);
    section.addEventListener('mouseleave', handleMouseLeave);

    // Cleanup
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
      section.removeEventListener('mousemove', handleMouseMove);
      section.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <section ref={sectionRef} id="features" className={styles.featuresSection}>
      {/* Floating Background Elements */}
      <div className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}></div>
        <div className={`${styles.floatingElement} ${styles.element2}`}></div>
        <div className={`${styles.floatingElement} ${styles.element3}`}></div>
        <div className={`${styles.floatingElement} ${styles.element4}`}></div>
      </div>

      {/* Glass Morphism Overlay */}
      <div className={styles.glassOverlay}></div>

      <div className={styles.container}>
        <div className={`${styles.heading} ${styles.animateOnScroll}`}>
          <h2 className={styles.title}>
            See the <span className={styles.gradientText}>Magic</span> in Action
          </h2>
          <p className={styles.subtitle}>
            Stop juggling multiple apps and endless to-do lists. {APP_NAME_SHORT} streamlines 
            your daily life so you can focus on what truly matters.
          </p>
        </div>
        
        <div ref={gridRef} className={styles.grid}>
          {features.map((feature, index) => (
            <div key={index} className={`${styles.card} ${styles.animateOnScroll}`}>
              <div className={styles.cardBackground}></div>
              <div className={styles.cardGlow}></div>
              
              <div className={styles.cardIcon}>
                {feature.icon}
                <div className={styles.iconGlow}></div>
              </div>
              
              <h3 className={styles.cardTitle}>{feature.title}</h3>
              
              <ul className={styles.cardPoints}>
                {feature.points.map((point, i) => (
                  <li key={i}>
                    <CheckCircle2 size={16} className={styles.pointIcon} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};