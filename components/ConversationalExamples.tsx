import React, { useState, useEffect, useRef } from 'react';
import { Calendar, ShoppingCart, Plane, Target, Bell, Heart } from 'lucide-react';
import styles from './ConversationalExamples.module.css';
import { APP_NAME_SHORT } from '../helpers/branding';

const examples = [
  {
    id: 'calendar',
    icon: <Calendar size={20} />,
    label: 'Calendar',
    prompt: 'Schedule a team meeting for Friday at 2pm.',
    response: 'Done. I\'ve added "Team Meeting" to your calendar for this Friday at 2 PM and invited your team.',
  },
  {
    id: 'shopping',
    icon: <ShoppingCart size={20} />,
    label: 'Shopping',
    prompt: 'Add avocados, chicken breast, and almond milk to my grocery list.',
    response: 'Got it. I\'ve added those items to your grocery list under their respective categories.',
  },
  {
    id: 'travel',
    icon: <Plane size={20} />,
    label: 'Travel',
    prompt: 'Find me the best flights to Lisbon for a weekend trip next month.',
    response: 'Searching... I found a direct round-trip flight for £120. Would you like me to show you the details?',
  },
  {
    id: 'goals',
    icon: <Target size={20} />,
    label: 'Goals',
    prompt: 'What\'s my progress on the "Read 12 books this year" goal?',
    response: 'You\'re doing great! You\'ve logged 8 books so far, which is right on track to meet your goal.',
  },
  {
    id: 'reminders',
    icon: <Bell size={20} />,
    label: 'Reminders',
    prompt: 'Remind me to call the dentist tomorrow morning.',
    response: 'Reminder set: "Call the dentist" for tomorrow at 9 AM. I\'ll notify you then.',
  },
  {
    id: 'health',
    icon: <Heart size={20} />,
    label: 'Health',
    prompt: 'Log that I went for a 30-minute run today.',
    response: 'Workout logged! Great job staying consistent with your fitness goals.',
  },
];

export const ConversationalExamples = () => {
  const [activeExample, setActiveExample] = useState(examples[0]);
  const sectionRef = useRef<HTMLElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const chat = chatRef.current;

    if (!section || !chat) return;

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

    // Observe heading elements
    const title = section.querySelector(`.${styles.title}`);
    const subtitle = section.querySelector(`.${styles.subtitle}`);
    const demoWrapper = section.querySelector(`.${styles.demoWrapper}`);
    
    if (title) observer.observe(title);
    if (subtitle) observer.observe(subtitle);
    if (demoWrapper) observer.observe(demoWrapper);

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
    <section ref={sectionRef} className={styles.convoSection}>
      {/* Glass Morphism Overlay */}
      <div className={styles.glassOverlay}></div>
      
      {/* Floating Background Elements */}
      <div className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}></div>
        <div className={`${styles.floatingElement} ${styles.element2}`}></div>
        <div className={`${styles.floatingElement} ${styles.element3}`}></div>
      </div>

      <div className={styles.container}>
        <div className={styles.heading}>
          <h2 className={`${styles.title} ${styles.animateOnScroll}`}>Experience {APP_NAME_SHORT} in Action</h2>
          <p className={`${styles.subtitle} ${styles.animateOnScroll}`}>
            Interact with {APP_NAME_SHORT} just like you would with a real assistant. Use natural language to manage your life effortlessly.
          </p>
        </div>

        <div className={`${styles.demoWrapper} ${styles.animateOnScroll}`}>
          <div className={styles.tabs}>
            {examples.map((example) => (
              <button
                key={example.id}
                className={`${styles.tab} ${activeExample.id === example.id ? styles.active : ''}`}
                onClick={() => setActiveExample(example)}
              >
                {example.icon}
                <span>{example.label}</span>
              </button>
            ))}
          </div>

          <div ref={chatRef} className={styles.chatInterface}>
            <div className={styles.chatWindow}>
              <div className={styles.messageUser}>
                <p>{activeExample.prompt}</p>
              </div>
              <div className={styles.messageAi}>
                <div className={styles.aiAvatar}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" fill="currentColor"/>
                    <path d="M12 6C9.79 6 8 7.79 8 10C8 12.21 9.79 14 12 14C14.21 14 16 12.21 16 10C16 7.79 14.21 6 12 6ZM12 12C10.9 12 10 11.1 10 10C10 8.9 10.9 8 12 8C13.1 8 14 8.9 14 10C14 11.1 13.1 12 12 12Z" fill="currentColor"/>
                    <path d="M18 16.5C18 15.5 16.43 15 15 15C14.47 15 13.95 15.08 13.46 15.22C14.44 15.89 15 16.93 15 18V18.5H18V16.5Z" fill="currentColor"/>
                    <path d="M9 15C7.57 15 6 15.5 6 16.5V18.5H9V18C9 16.93 9.56 15.89 10.54 15.22C10.05 15.08 9.53 15 9 15Z" fill="currentColor"/>
                  </svg>
                </div>
                <div className={styles.messageContent}>
                  <p>{activeExample.response}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};