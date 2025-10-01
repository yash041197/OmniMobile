import React, { useEffect, useRef } from 'react';
import { Target, ShoppingCart, Calendar, Plane, BotMessageSquare, CheckCircle2 } from 'lucide-react';
import styles from './ProblemSolutionFeatures.module.css';

const features = [
  {
    problem: "Working harder but not getting closer to your goals?",
    solution: "Smart Goal Management",
    icon: <Target />,
    benefits: [
      "Set clear, actionable goals with AI suggestions.",
      "Track progress automatically and get motivational nudges.",
      "Visualize your achievements and stay focused on what matters."
    ]
  },
  {
    problem: "Tired of messy, disorganized shopping lists?",
    solution: "Intelligent Shopping Lists",
    icon: <ShoppingCart />,
    benefits: [
      "Automatically categorize items for faster shopping trips.",
      "Add items with your voice or by snapping a photo.",
      "Never forget an item with smart reminders."
    ]
  },
  {
    problem: "Constantly double-booking or missing appointments?",
    solution: "Universal Calendar Sync",
    icon: <Calendar />,
    benefits: [
      "See all your calendars (Google, iCloud, etc.) in one place.",
      "AI detects potential conflicts before they happen.",
      "Create events using natural language, like 'Coffee with Alex next Tuesday'."
    ]
  },
  {
    problem: "Travel planning that eats up hours of your time?",
    solution: "AI-Powered Travel Planning",
    icon: <Plane />,
    benefits: [
      "Get personalized flight and hotel suggestions based on your budget.",
      "Build a complete itinerary in minutes, not hours.",
      "Manage all your bookings and travel documents in one spot."
    ]
  },
  {
    problem: "Feeling overwhelmed by too many apps and clicks?",
    solution: "Conversational AI Assistant",
    icon: <BotMessageSquare />,
    benefits: [
      "Manage your entire day just by talking or texting.",
      "Context-aware assistant that understands your needs.",
      "Reduce screen time and mental clutter with a single interface."
    ]
  }
];

export const ProblemSolutionFeatures = () => {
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
    const cardElements = cards.querySelectorAll(`.${styles.card}`);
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

  return (
    <section ref={sectionRef} className={styles.psSection}>
      {/* Glass Morphism Overlay */}
      <div className={styles.glassOverlay}></div>
      
      {/* Floating Background Elements */}
      <div className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}></div>
        <div className={`${styles.floatingElement} ${styles.element2}`}></div>
        <div className={`${styles.floatingElement} ${styles.element3}`}></div>
        <div className={`${styles.floatingElement} ${styles.element4}`}></div>
      </div>

      <div className={styles.container}>
        <div className={styles.heading}>
          <h2 className={`${styles.title} ${styles.animateOnScroll}`}>From Chaos to Clarity</h2>
          <p className={`${styles.subtitle} ${styles.animateOnScroll}`}>
            OmniPA is designed to solve the everyday frustrations that hold you back. Turn your pain points into productivity superpowers.
          </p>
        </div>
        <div ref={cardsRef} className={styles.grid}>
          {features.map((feature, index) => (
            <div key={index} className={`${styles.card} ${styles.animateOnScroll}`}>
              <div className={styles.problem}>
                <p>"{feature.problem}"</p>
              </div>
              <div className={styles.solution}>
                <div className={styles.solutionHeader}>
                  <div className={styles.iconWrapper}>
                    {feature.icon}
                  </div>
                  <h3 className={styles.solutionTitle}>{feature.solution}</h3>
                </div>
                <ul className={styles.benefitsList}>
                  {feature.benefits.map((benefit, i) => (
                    <li key={i}>
                      <CheckCircle2 size={16} className={styles.checkIcon} />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={styles.cardGlow}></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};