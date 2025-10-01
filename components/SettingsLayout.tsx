import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, Bell, Calendar, Shield, SunMoon, Crown, MessageSquare, Settings, Sparkles, Target } from 'lucide-react';
import { useAuth } from '../helpers/useAuth';
import styles from './SettingsLayout.module.css';

const settingsTabs = [
  {
    id: 'profile',
    label: 'Profile & Account',
    icon: User,
    path: '/profile',
  },
  {
    id: 'subscription',
    label: 'Subscription & Billing',
    icon: Crown,
    path: '/settings/subscription',
  },
  {
    id: 'support',
    label: 'Support & Feedback',
    icon: MessageSquare,
    path: '/settings/support',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: Bell,
    path: '/settings/notifications',
  },
  {
    id: 'calendar',
    label: 'Calendar Integration',
    icon: Calendar,
    path: '/settings/calendar',
  },
  {
    id: 'privacy',
    label: 'Privacy & Security',
    icon: Shield,
    path: '/settings/privacy',
  },
  {
    id: 'appearance',
    label: 'Appearance',
    icon: SunMoon,
    path: '/settings/appearance',
  },
  {
    id: 'admin',
    label: 'Admin Panel',
    icon: Settings,
    path: '/settings/admin',
    adminOnly: true,
  },
];

export const SettingsLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { authState } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);

  const isAdmin = authState.type === 'authenticated' && authState.user.role === 'admin';

  useEffect(() => {
    const container = containerRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!container || !floatingElements) return;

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
    const animatedElements = container.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((el, index) => {
      const element = el as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.1}s`);
      observer.observe(element);
    });

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.15 + (index * 0.05);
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
      const containerRect = container.getBoundingClientRect();
      
      if (clientY >= containerRect.top && clientY <= containerRect.bottom) {
        const x = ((clientX - containerRect.left) / containerRect.width) * 100;
        const y = ((clientY - containerRect.top) / containerRect.height) * 100;
        
        container.style.setProperty('--mouse-x', `${x}%`);
        container.style.setProperty('--mouse-y', `${y}%`);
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
    <div ref={containerRef} className={styles.container}>
      {/* Floating Background Elements */}
      <div ref={floatingElementsRef} className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}>
          <Settings />
        </div>
        <div className={`${styles.floatingElement} ${styles.element2}`}>
          <User />
        </div>
        <div className={`${styles.floatingElement} ${styles.element3}`}></div>
        <div className={`${styles.floatingElement} ${styles.element4}`}></div>
        <div className={`${styles.floatingElement} ${styles.element5}`}>
          <Sparkles />
        </div>
      </div>

      {/* Glass Morphism Overlay */}
      <div className={styles.glassOverlay}></div>

      <header className={`${styles.header} ${styles.animateOnScroll}`}>
        <div className={styles.headerContent}>
          <h1 className={styles.headerTitle}>Settings</h1>
          <p className={styles.headerSubtitle}>Manage your account settings and preferences.</p>
        </div>
      </header>

      <div className={`${styles.content} ${styles.animateOnScroll}`}>
        <nav className={styles.sidebar}>
          {settingsTabs
            .filter(tab => !tab.adminOnly || isAdmin)
            .map((tab, index) => {
              const isActive = location.pathname === tab.path;
              return (
                <Link
                  key={tab.id}
                  to={tab.path}
                  className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                  style={{ '--nav-delay': `${index * 0.05}s` } as React.CSSProperties}
                >
                  <tab.icon size={20} />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
        </nav>

        <main className={`${styles.mainPanel} ${styles.animateOnScroll}`}>
          {children}
        </main>
      </div>
    </div>
  );
};