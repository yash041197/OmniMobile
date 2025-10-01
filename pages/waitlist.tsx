import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle, Mail, User, Loader2, Sparkles, Zap } from 'lucide-react';

import { useAuth } from '../helpers/useAuth';
import { schema as waitlistSchema, InputType as WaitlistInputType, postWaitlist } from '../endpoints/waitlist_POST.schema';
import { LandingHeader } from '../components/LandingHeader';
import { LandingFooter } from '../components/LandingFooter';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

import styles from './waitlist.module.css';

export default function WaitlistPage() {
  const { authState } = useAuth();
  const [submissionResult, setSubmissionResult] = useState<{ position: number; email: string } | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);

  const methods = useForm<WaitlistInputType>({
    resolver: zodResolver(waitlistSchema),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = methods;

  const mutation = useMutation({
    mutationFn: postWaitlist,
    onSuccess: (data) => {
      if ('success' in data) {
        const formData = methods.getValues();
        setSubmissionResult({ position: data.position, email: formData.email });
      } else {
        // This case should ideally not be hit if server returns non-2xx on error
        setError('root.serverError', { type: 'custom', message: data.error || 'An unknown error occurred.' });
      }
    },
    onError: (error) => {
      if (error instanceof Error) {
        setError('root.serverError', { type: 'custom', message: error.message });
      } else {
        setError('root.serverError', { type: 'custom', message: 'An unexpected error occurred.' });
      }
    },
  });

  const onSubmit = (data: WaitlistInputType) => {
    mutation.mutate(data);
  };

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
        const speed = 0.1 + (index * 0.05);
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

  if (authState.type === 'authenticated') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <>
      <Helmet>
        <title>Join the Waitlist - OMNI</title>
        <meta name="description" content="Be the first to experience OMNI, the AI-powered personal assistant that brings clarity to your life. Join our waitlist today." />
      </Helmet>
      <div ref={pageRef} className={styles.pageContainer}>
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
          <div className={`${styles.card} ${styles.animateOnScroll}`}>
            {submissionResult ? (
              <div className={styles.successState}>
                <div className={styles.successIconWrapper}>
                  <CheckCircle className={styles.successIcon} size={48} />
                  <div className={styles.successGlow}></div>
                </div>
                <h1 className={styles.title}>
                  You're on the <span className={styles.gradientText}>list!</span>
                </h1>
                <p className={styles.description}>
                  Thank you for joining the OMNI waitlist. You are position <strong className={styles.positionHighlight}>#{submissionResult.position}</strong>.
                </p>
                <p className={styles.description}>
                  We'll notify you via email as soon as your spot is ready. In the meantime, help us build the perfect assistant for you by sharing your thoughts in our quick survey.
                </p>
                <div className={styles.buttonGroup}>
                  <Button asChild size="lg" className={styles.actionButton}>
                    <Link to={`/survey?email=${encodeURIComponent(submissionResult.email)}`}>Take the Survey</Link>
                  </Button>
                  <Button asChild variant="ghost" size="lg">
                    <Link to="/">Back to Home</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.headerSection}>
                  <div className={styles.iconWrapper}>
                    <Mail className={styles.headerIcon} />
                    <div className={styles.iconGlow}></div>
                  </div>
                  <h1 className={styles.title}>
                    Join the <span className={styles.gradientText}>Waitlist</span>
                  </h1>
                  <p className={styles.description}>
                    Be the first to experience the future of personal productivity. Sign up to get early access to OMNI.
                  </p>
                </div>
                
                <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
                  <div className={styles.inputGroup}>
                    <label htmlFor="displayName" className={styles.label}>Display Name</label>
                    <div className={styles.inputWrapper}>
                      <User className={styles.inputIcon} size={18} />
                      <Input
                        id="displayName"
                        type="text"
                        placeholder="Your Name"
                        {...register('displayName')}
                        aria-invalid={errors.displayName ? "true" : "false"}
                        className={`${styles.premiumInput} ${errors.displayName ? styles.inputError : ''}`}
                      />
                    </div>
                    {errors.displayName && <p className={styles.errorMessage}>{errors.displayName.message}</p>}
                  </div>

                  <div className={styles.inputGroup}>
                    <label htmlFor="email" className={styles.label}>Email Address</label>
                    <div className={styles.inputWrapper}>
                      <Mail className={styles.inputIcon} size={18} />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        {...register('email')}
                        aria-invalid={errors.email ? "true" : "false"}
                        className={`${styles.premiumInput} ${errors.email ? styles.inputError : ''}`}
                      />
                    </div>
                    {errors.email && <p className={styles.errorMessage}>{errors.email.message}</p>}
                  </div>

                  {errors.root?.serverError && (
                    <p className={styles.errorMessage}>{errors.root.serverError.message}</p>
                  )}

                  <Button type="submit" size="lg" disabled={mutation.isPending} className={styles.submitButton}>
                    {mutation.isPending ? (
                      <>
                        <Loader2 className={styles.spinner} size={20} />
                        Joining...
                      </>
                    ) : (
                      'Join Now'
                    )}
                  </Button>
                </form>
                <p className={styles.terms}>
                  By joining, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>.
                </p>
              </>
            )}
          </div>
        </main>
        <LandingFooter />
      </div>
    </>
  );
}