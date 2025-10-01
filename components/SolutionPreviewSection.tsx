import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MessageSquare, Calendar, CheckCircle } from 'lucide-react';
import { Button } from './Button';
import styles from './SolutionPreviewSection.module.css';
import { APP_NAME_SHORT } from '../helpers/branding';

export const SolutionPreviewSection = () => {
  const features = [
    {
      icon: <MessageSquare />,
      title: "Just Talk to It",
        description: `"Add milk to shopping list" or "Schedule dentist appointment" - ${APP_NAME_SHORT} understands and acts`
    },
    {
      icon: <Calendar />,
      title: "Sees Your Whole Life",
      description: "Connects your calendar, goals, and tasks to give you intelligent suggestions that actually make sense"
    },
    {
      icon: <CheckCircle />,
      title: "Handles the Details",
      description: "From breaking down big goals to remembering the small stuff - it's like having a personal chief of staff"
    }
  ];

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.badge}>
            <Sparkles className={styles.badgeIcon} />
            <span>Your Clarity Companion</span>
          </div>
          
          <h2 className={styles.title}>
            What if you had an AI that actually understood your life?
          </h2>
          
          <p className={styles.subtitle}>
            {APP_NAME_SHORT} doesn't just manage tasks - it transforms how you think about productivity. 
            Finally, an assistant that works the way your brain does.
          </p>

          <div className={styles.featuresGrid}>
            {features.map((feature, index) => (
              <div key={index} className={styles.featureCard}>
                <div className={styles.featureIcon}>
                  {feature.icon}
                </div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDescription}>{feature.description}</p>
              </div>
            ))}
          </div>

          <Button size="lg" className={styles.ctaButton} asChild>
            <Link to="#how-it-works">
              See How It Works
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};