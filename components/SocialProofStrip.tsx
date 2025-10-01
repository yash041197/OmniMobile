import React, { useEffect, useRef } from 'react';
import styles from './SocialProofStrip.module.css';
import { socialProofMetrics } from '../helpers/socialProofData';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';

export const SocialProofStrip = ({ className }: { className?: string }) => {
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;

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

    // Observe metric items for staggered animations
    const metricItems = strip.querySelectorAll(`.${styles.metricItem}`);
    metricItems.forEach((item, index) => {
      const element = item as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.1}s`);
      observer.observe(element);
    });

    // Subtle floating animation
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const stripTop = strip.offsetTop;
      const stripHeight = strip.offsetHeight;
      const windowHeight = window.innerHeight;

      // Check if strip is in viewport
      if (scrollY + windowHeight > stripTop && scrollY < stripTop + stripHeight) {
        const progress = (scrollY + windowHeight - stripTop) / (stripHeight + windowHeight);
        const floatOffset = Math.sin(progress * Math.PI) * 5;
        strip.style.transform = `translate3d(0, ${floatOffset}px, 0)`;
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

    // Cleanup
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
    };
  }, []);

  const { userCount, rating, testimonial } = socialProofMetrics;
  const UserIcon = userCount.icon;
  const RatingIcon = rating.icon;

  return (
    <div ref={stripRef} className={`${styles.strip} ${className ?? ''}`}>
      {/* Glass Morphism Background */}
      <div className={styles.glassBackground}></div>
      
      {/* Floating Elements */}
      <div className={styles.floatingElements}>
        <div className={`${styles.floatingElement} ${styles.element1}`}></div>
        <div className={`${styles.floatingElement} ${styles.element2}`}></div>
      </div>

      <div className={`${styles.metricItem} ${styles.animateOnScroll}`}>
        <div className={styles.iconWrapper}>
          <UserIcon className={styles.icon} />
        </div>
        <p className={styles.metricText}>
          <strong>{userCount.value}</strong> {userCount.label}
        </p>
      </div>
      
      <div className={styles.separator} />
      
      <div className={`${styles.metricItem} ${styles.animateOnScroll}`}>
        <div className={styles.iconWrapper}>
          <RatingIcon className={styles.icon} />
        </div>
        <p className={styles.metricText}>
          <strong>★ {rating.value}</strong> {rating.label}
        </p>
      </div>
      
      <div className={`${styles.separator} ${styles.mobileHidden}`} />
      
      <div className={`${styles.metricItem} ${styles.testimonial} ${styles.mobileHidden} ${styles.animateOnScroll}`}>
        <div className={styles.avatarWrapper}>
          <Avatar className={styles.avatar}>
            <AvatarImage src={testimonial.author.avatarUrl} alt={testimonial.author.name} />
            <AvatarFallback>{testimonial.author.avatarFallback}</AvatarFallback>
          </Avatar>
          <div className={styles.avatarGlow}></div>
        </div>
        <blockquote className={styles.quote}>
          "{testimonial.quote}"
          <cite>– {testimonial.author.name}</cite>
        </blockquote>
      </div>
    </div>
  );
};