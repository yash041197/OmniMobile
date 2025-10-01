import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../helpers/useAuth";
import { 
  ArrowRight, 
} from "lucide-react";
import { Button } from "../components/Button";
import { LandingHeader } from "../components/LandingHeader";
import { LandingFooter } from "../components/LandingFooter";
import { LandingHero } from "../components/LandingHero";
import { SocialProofStrip } from "../components/SocialProofStrip";
import { ProblemRecognitionSection } from "../components/ProblemRecognitionSection";
import { LiveDemoSection } from "../components/LiveDemoSection";
import { ConversationalExamples } from "../components/ConversationalExamples";
import { ProblemSolutionFeatures } from "../components/ProblemSolutionFeatures";
import { LandingBenefits } from "../components/LandingBenefits";
import { TransformationPromiseSection } from "../components/TransformationPromiseSection";
import { useScrollReveal } from "../helpers/useScrollReveal";
import { APP_NAME_FULL, APP_NAME_SHORT } from "../helpers/branding";
import styles from "./_index.module.css";

export default function HomePage() {
  const { authState } = useAuth();

  // For loading state, show minimal content while auth is being determined
  if (authState.type === "loading") {
    return (
      <div className={styles.minimalLoading}>
        <div className={styles.minimalLoadingSpinner}></div>
      </div>
    );
  }

  // Show landing page for all users (both authenticated and unauthenticated)
  return <LandingPage />;
}

// Landing Page Component for unauthenticated users
function LandingPage() {
  const handleGetStarted = () => {
    // Navigate to waitlist page
    window.location.href = '/waitlist';
  };

  // Use the scroll reveal hook for consistent animations
  const heroRef = useScrollReveal({ delay: 0 });
  const socialProofRef = useScrollReveal({ delay: 100 });
  const problemRef = useScrollReveal({ delay: 200 });
  const demoRef = useScrollReveal({ delay: 300 });
  const conversationRef = useScrollReveal({ delay: 400 });
  const featuresRef = useScrollReveal({ delay: 500 });
  const benefitsRef = useScrollReveal({ delay: 600 });
  const transformationRef = useScrollReveal({ delay: 700 });
  const finalCtaRef = useScrollReveal({ delay: 800 });

  return (
    <>
      <Helmet>
        <title>{APP_NAME_FULL}</title>
        <meta name="description" content={`Stop living in reaction mode. Start living with intention. ${APP_NAME_SHORT} is the AI assistant that turns daily chaos into effortless clarity, so you can focus on what actually matters.`} />
        <meta name="keywords" content="AI personal assistant, productivity, intentional living, daily planning, task management, goal tracking, personal intelligence, clarity, focus" />
        
        {/* Favicon and App Icons */}
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🤖</text></svg>" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png" />
        
        {/* Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Sora:wght@400;500;600;700&display=swap" rel="stylesheet" />
        
        {/* PWA Meta Tags */}
        <meta name="theme-color" content="#3b82f6" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content={APP_NAME_SHORT} />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        
        {/* Open Graph Tags */}
        <meta property="og:title" content={APP_NAME_FULL} />
        <meta property="og:description" content={`Stop living in reaction mode. Start living with intention. The AI assistant that turns daily chaos into effortless clarity.`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={window.location.href} />
        <meta property="og:image" content="/icons/og-image.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content={APP_NAME_SHORT} />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={APP_NAME_FULL} />
        <meta name="twitter:description" content={`Stop living in reaction mode. Start living with intention. The AI assistant that turns daily chaos into effortless clarity.`} />
        <meta name="twitter:image" content="/icons/twitter-card.png" />
        
        {/* Additional SEO Tags */}
        <meta name="robots" content="index, follow" />
        <meta name="author" content={`${APP_NAME_SHORT} Team`} />
        <meta name="language" content="English" />
        <meta name="revisit-after" content="7 days" />
        <link rel="canonical" href={window.location.href} />
      </Helmet>
      <div className={styles.landingContainer}>
        {/* Header */}
        <LandingHeader />

        {/* Hero Section */}
        <div ref={heroRef}>
          <LandingHero 
            onJoinWaitlistClick={handleGetStarted}
            joinedWaitlist={false}
          />
        </div>

        {/* Social Proof - Build trust immediately */}
        <div ref={socialProofRef} className={styles.socialProofSection}>
          <SocialProofStrip />
        </div>

        {/* Problem Recognition Section */}
        <div ref={problemRef}>
          <ProblemRecognitionSection />
        </div>

        {/* Live Demo - Show product in action */}
        <section ref={demoRef} id="how-it-works" className={styles.hashSection}>
          <LiveDemoSection />
        </section>

        {/* Conversational Examples - Demonstrate AI capabilities */}
        <div ref={conversationRef}>
          <ConversationalExamples />
        </div>

        {/* Problem-Solution Features - Address specific pain points with "From Chaos to Clarity" */}
        <section ref={featuresRef} id="features" className={styles.hashSection}>
          <ProblemSolutionFeatures />
        </section>

        {/* Benefits Section - Reinforce value proposition */}
        <div ref={benefitsRef}>
          <LandingBenefits />
        </div>

        {/* Transformation Promise */}
        <div ref={transformationRef}>
          <TransformationPromiseSection />
        </div>

        {/* Final CTA Section */}
        <section ref={finalCtaRef} className={styles.finalCta}>
          <div className={styles.finalCtaContent}>
            <h2 className={styles.finalCtaTitle}>Ready to Transform Your Life?</h2>
            <p className={styles.finalCtaDescription}>
              Join thousands of early users who are already experiencing the power of intentional living. 
              Limited spots available for our exclusive beta launch.
            </p>
            <Button size="lg" asChild className={styles.finalCtaButton}>
              <Link to="/waitlist">
                Join the Waitlist
                <ArrowRight className={styles.buttonIcon} />
              </Link>
            </Button>
          </div>
        </section>

        {/* Footer */}
        <LandingFooter />
      </div>
    </>
  );
}