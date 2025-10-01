import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './Button';
import { Testimonial } from './Testimonial';

import { ArrowRight, Rocket, Sparkles, Zap } from 'lucide-react';
import styles from './LandingHero.module.css';
import { APP_NAME_SHORT } from '../helpers/branding';

interface LandingHeroProps {
  onJoinWaitlistClick: () => void;
  joinedWaitlist: boolean;
}

export const LandingHero = ({ onJoinWaitlistClick, joinedWaitlist }: LandingHeroProps) => {
  const heroRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const content = contentRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!hero || !content || !floatingElements) return;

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
    const animatedElements = content.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((el) => observer.observe(el));

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const heroHeight = hero.offsetHeight;
      const scrollProgress = Math.min(scrollY / heroHeight, 1);

      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.3 + (index * 0.1);
        const yOffset = scrollY * speed;
        element.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      });

      // Content parallax
      content.style.transform = `translate3d(0, ${scrollY * 0.1}px, 0)`;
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
      const heroRect = hero.getBoundingClientRect();
      
      if (clientY >= heroRect.top && clientY <= heroRect.bottom) {
        const x = ((clientX - heroRect.left) / heroRect.width) * 100;
        const y = ((clientY - heroRect.top) / heroRect.height) * 100;
        
        hero.style.setProperty('--mouse-x', `${x}%`);
        hero.style.setProperty('--mouse-y', `${y}%`);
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

  const testimonials = [
    {
      quote: `${APP_NAME_SHORT} transformed how I manage my daily tasks. Everything I need is finally in one place.`,
      author: "Sarah Chen",
      role: "Product Manager",
      company: "TechCorp",
      avatarUrl: "https://i.pravatar.cc/150?img=1"
    },
    {
      quote: "The AI automation saves me 2 hours every day. It's like having a personal assistant.",
      author: "Mike Rodriguez",
      role: "Founder",
      company: "StartupXYZ",
      avatarUrl: "https://i.pravatar.cc/150?img=3"
    },
    {
      quote: "Finally, a productivity app that actually understands what I need. Game changer!",
      author: "Emily Watson",
      role: "Freelance Designer",
      company: "Creative Studio",
      avatarUrl: "https://i.pravatar.cc/150?img=9"
    }
  ];

  return (
    <section ref={heroRef} className={styles.hero}>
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

      <div className={styles.container}>
        {/* Main Content */}
        <div ref={contentRef} className={styles.content}>
          <div className={`${styles.badge} ${styles.animateOnScroll}`}>
            <Rocket className={styles.badgeIcon} />
            <span>🚀 Limited Early Access</span>
          </div>
          
          <h1 className={`${styles.headline} ${styles.animateOnScroll}`}>
            Be First to Experience the{" "}
            <span className={styles.gradientText}>Future</span>{" "}of{" "}
            <span className={styles.highlightText}>Personal Productivity</span>
          </h1>
          
          <p className={`${styles.subtitle} ${styles.animateOnScroll}`}>
            Join our exclusive waitlist and be among the first to access {APP_NAME_SHORT} - 
            the AI assistant that transforms daily chaos into effortless clarity.
          </p>
          
          <div className={`${styles.ctaButtons} ${styles.animateOnScroll}`}>
            {joinedWaitlist ? (
              <Button size="lg" disabled className={styles.primaryButton}>
                ✓ You're on the waitlist!
              </Button>
            ) : (
              <Button size="lg" asChild className={styles.primaryButton}>
                <Link to="/waitlist">
                  Join the Waitlist
                  <ArrowRight className={styles.buttonIcon} />
                </Link>
              </Button>
            )}
          </div>

          {/* Floating Cards */}
          <div className={`${styles.floatingCards} ${styles.animateOnScroll}`}>
            <div className={styles.floatingCard}>
              <div className={styles.cardIcon}>⚡</div>
              <div className={styles.cardContent}>
                <h3>AI-Powered</h3>
                <p>Smart automation</p>
              </div>
            </div>
            <div className={styles.floatingCard}>
              <div className={styles.cardIcon}>🎯</div>
              <div className={styles.cardContent}>
                <h3>Goal Focused</h3>
                <p>Intentional living</p>
              </div>
            </div>
            <div className={styles.floatingCard}>
              <div className={styles.cardIcon}>🔒</div>
              <div className={styles.cardContent}>
                <h3>Secure</h3>
                <p>Privacy first</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};