import React, { useEffect, useRef } from 'react';
import {
  Target,
  ShoppingCart,
  Calendar,
  BotMessageSquare,
  Plane,
  BarChart2,
  PlusCircle,
  Check,
  CheckCircle2,
  Dumbbell,
  CalendarPlus,
  ArrowRight,
} from 'lucide-react';
import styles from './LiveDemoSection.module.css';
import { Button } from './Button';
import { APP_NAME_SHORT } from '../helpers/branding';

export const LiveDemoSection = () => {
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

    // Observe all cards for staggered animations
    const cardElements = cards.querySelectorAll(`.${styles.card}`);
    cardElements.forEach((card, index) => {
      const element = card as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.1}s`);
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
    <section ref={sectionRef} className={styles.liveDemoSection}>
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
          <h2 className={`${styles.title} ${styles.animateOnScroll}`}>See {APP_NAME_SHORT} in Action</h2>
          <p className={`${styles.subtitle} ${styles.animateOnScroll}`}>
            Get a glimpse of how {APP_NAME_SHORT} seamlessly integrates into your daily life, bringing all your tasks, goals, and plans into one intelligent view.
          </p>
        </div>

        <div ref={cardsRef} className={styles.demoContainer}>
          {/* Column 1 */}
          <div className={styles.column}>
            <div className={`${styles.card} ${styles.goalsCard} ${styles.animateOnScroll}`}>
              <div className={styles.cardHeader}>
                <Target size={18} />
                <h3 className={styles.cardTitle}>Goals</h3>
              </div>
              <div className={styles.goalItem}>
                <div className={styles.goalProgress}>
                  <div className={styles.progressCircle}>
                    <svg viewBox="0 0 36 36">
                      <path
                        className={styles.circleBg}
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={styles.circle}
                        strokeDasharray="66, 100"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span>2/3</span>
                  </div>
                </div>
                <div className={styles.goalText}>
                  <p>Exercise 3x/week</p>
                  <small>2 workouts logged</small>
                </div>
              </div>
              <div className={styles.cardGlow}></div>
            </div>

            <div className={`${styles.card} ${styles.shoppingCard} ${styles.animateOnScroll}`}>
              <div className={styles.cardHeader}>
                <ShoppingCart size={18} />
                <h3 className={styles.cardTitle}>Shopping List</h3>
              </div>
              <ul className={styles.shoppingList}>
                <li className={styles.completed}>
                  <CheckCircle2 size={16} />
                  <span>Organic Milk</span>
                </li>
                <li>
                  <div className={styles.checkbox}></div>
                  <span>Bread</span>
                </li>
                <li>
                  <div className={styles.checkbox}></div>
                  <span>Apples</span>
                </li>
              </ul>
              <div className={styles.cardGlow}></div>
            </div>
          </div>

          {/* Column 2 */}
          <div className={styles.column}>
            <div className={`${styles.card} ${styles.calendarCard} ${styles.animateOnScroll}`}>
              <div className={styles.cardHeader}>
                <Calendar size={18} />
                <h3 className={styles.cardTitle}>Today's Calendar</h3>
              </div>
              <div className={styles.calendarEvent}>
                <div className={styles.eventTime}>9:00 AM</div>
                <div className={styles.eventDetails}>Team Meeting</div>
              </div>
              <div className={styles.calendarEvent}>
                <div className={styles.eventTime}>2:00 PM</div>
                <div className={styles.eventDetails}>Client Call</div>
              </div>
              <div className={styles.cardGlow}></div>
            </div>

            <div className={`${styles.card} ${styles.chatCard} ${styles.animateOnScroll}`}>
              <div className={styles.cardHeader}>
                <BotMessageSquare size={18} />
                <h3 className={styles.cardTitle}>AI Assistant</h3>
              </div>
              <div className={styles.chatBubbleUser}>
                <p>Schedule lunch tomorrow</p>
              </div>
              <div className={styles.chatBubbleAi}>
                <Check size={16} />
                <p>Done! Lunch with Sarah at 12:30 PM.</p>
              </div>
              <div className={styles.cardGlow}></div>
            </div>

            <div className={`${styles.card} ${styles.travelCard} ${styles.animateOnScroll}`}>
              <div className={styles.cardHeader}>
                <Plane size={18} />
                <h3 className={styles.cardTitle}>Upcoming Trip</h3>
              </div>
              <div className={styles.travelDetails}>
                <div className={styles.route}>
                  <span>London</span>
                  <ArrowRight size={16} />
                  <span>Paris</span>
                </div>
                <div className={styles.info}>
                  <span>£250</span>
                  <span>2h 15m</span>
                </div>
                <div className={styles.status}>
                  <CheckCircle2 size={14} /> Booked!
                </div>
              </div>
              <div className={styles.cardGlow}></div>
            </div>
          </div>

          {/* Column 3 */}
          <div className={styles.column}>
            <div className={`${styles.card} ${styles.analyticsCard} ${styles.animateOnScroll}`}>
              <div className={styles.cardHeader}>
                <BarChart2 size={18} />
                <h3 className={styles.cardTitle}>Analytics</h3>
              </div>
              <div className={styles.analyticsContent}>
                <div className={styles.analyticsChart}>
                  <svg viewBox="0 0 36 36">
                    <path
                      className={styles.circleBg}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={styles.circle}
                      strokeDasharray="80, 100"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className={styles.chartText}>
                    <span>80%</span>
                    <small>Goals Completed</small>
                  </div>
                </div>
              </div>
              <div className={styles.cardGlow}></div>
            </div>

            <div className={`${styles.card} ${styles.actionsCard} ${styles.animateOnScroll}`}>
              <div className={styles.cardHeader}>
                <PlusCircle size={18} />
                <h3 className={styles.cardTitle}>Quick Actions</h3>
              </div>
              <div className={styles.actions}>
                <Button variant="secondary" size="sm">
                  <Dumbbell size={14} /> Log Workout
                </Button>
                <Button variant="secondary" size="sm">
                  <CalendarPlus size={14} /> Plan Weekend
                </Button>
              </div>
              <div className={styles.cardGlow}></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};