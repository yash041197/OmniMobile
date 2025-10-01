import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useAuth } from "../helpers/useAuth";
import { PasswordRegisterForm } from "../components/PasswordRegisterForm";
import { OAuthButtonGroup } from "../components/OAuthButtonGroup";
import { AuthLoadingState } from "../components/AuthLoadingState";
import { Button } from "../components/Button";
import styles from "./register.module.css";
import { LogOut, User, UserPlus, Sparkles, Rocket, Crown } from "lucide-react";

export default function RegisterPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);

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
      element.style.setProperty('--animation-delay', `${index * 0.12}s`);
      observer.observe(element);
    });

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.18 + (index * 0.09);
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
  const { authState, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (authState.type === "loading") {
    return <AuthLoadingState title="Checking session..." />;
  }

  return (
    <>
      <Helmet>
        <title>Register | OmniPA</title>
        <meta
          name="description"
          content="Create an account for OmniPA and start simplifying your life with AI."
        />
      </Helmet>
      <div ref={pageRef} className={styles.container}>
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <UserPlus />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Sparkles />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}>
            <Rocket />
          </div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}>
            <Crown />
          </div>
          <div className={`${styles.floatingElement} ${styles.element6}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <div className={styles.registerCard}>
          <div className={styles.cardGlow}></div>
          <div className={`${styles.cardContent} ${styles.animateOnScroll}`}>
            {authState.type === "authenticated" && (
              <div className={styles.authenticatedBanner}>
                <div className={styles.bannerContent}>
                  <User className={styles.bannerIcon} />
                  <div className={styles.bannerText}>
                    <p className={styles.bannerTitle}>Already signed in</p>
                    <p className={styles.bannerSubtitle}>
                      You're currently logged in as {authState.user.displayName}
                    </p>
                  </div>
                </div>
                <div className={styles.bannerActions}>
                  <Link to="/" className={styles.bannerLink}>
                    Go to Dashboard
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className={styles.logoutButton}
                  >
                    <LogOut size={16} />
                    Logout
                  </Button>
                </div>
              </div>
            )}

            <div className={`${styles.header} ${styles.animateOnScroll}`}>
              <div className={styles.logoContainer}>
                <div className={styles.logo}>
                  <span className={styles.logoText}>OmniPA</span>
                </div>
              </div>
              <h1 className={styles.title}>Create Your Account</h1>
              <p className={styles.subtitle}>
                Join thousands of users who are already boosting their productivity with AI-powered assistance.
              </p>
            </div>
            
            <div className={`${styles.formSection} ${styles.animateOnScroll}`}>
              <PasswordRegisterForm />
              
              <div className={styles.separator}>
                <div className={styles.separatorLine}></div>
                <span className={styles.separatorText}>OR</span>
                <div className={styles.separatorLine}></div>
              </div>
              
              <OAuthButtonGroup />
            </div>
            
            <div className={`${styles.footer} ${styles.animateOnScroll}`}>
              <p className={styles.footerText}>
                Already have an account?{" "}
                <Link to="/login" className={styles.link}>
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}