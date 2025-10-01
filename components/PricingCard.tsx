import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';
import styles from './PricingCard.module.css';

export interface PricingPlan {
  icon: React.ReactNode;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  savings: number;
  features: string[];
  cta: {
    text: string;
    link: string;
    disabled?: boolean;
    variant?: 'primary' | 'outline';
  };
  isPopular?: boolean;
  isComingSoon?: boolean;
  isContact?: boolean;
}

interface PricingCardProps {
  plan: PricingPlan;
  billingPeriod: 'monthly' | 'yearly';
  className?: string;
}

export const PricingCard = ({
  plan,
  billingPeriod,
  className,
}: PricingCardProps) => {
  const cardClasses = [
    styles.pricingCard,
    plan.isPopular ? styles.popularCard : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardClasses}>
      {plan.isPopular && (
        <Badge variant="default" className={styles.tierBadge}>
          Most Popular
        </Badge>
      )}
      {plan.isComingSoon && (
        <Badge variant="secondary" className={styles.tierBadge}>
          Coming Soon
        </Badge>
      )}

      <div className={styles.cardHeader}>
        <div className={styles.tierIcon}>
          {plan.icon}
          <div className={styles.iconGlow}></div>
        </div>
        <h3 className={styles.tierName}>{plan.name}</h3>
        <div className={styles.tierPricing}>
          {plan.isContact ? (
            <span className={styles.price}>Contact Us</span>
          ) : (
            <>
              {billingPeriod === 'yearly' && plan.monthlyPrice > 0 && (
                <div className={styles.originalPrice}>
                  <span className={styles.strikethrough}>
                    £{(plan.monthlyPrice * 12).toFixed(2)}
                  </span>
                  <span className={styles.pricePeriod}>/ year</span>
                </div>
              )}
              <div className={styles.currentPrice}>
                <span className={styles.price}>
                  £
                  {billingPeriod === 'yearly'
                    ? plan.yearlyPrice.toFixed(2)
                    : plan.monthlyPrice.toFixed(2)}
                </span>
                <span className={styles.pricePeriod}>
                  / {billingPeriod === 'yearly' ? 'year' : 'month'}
                </span>
              </div>
              {billingPeriod === 'yearly' && plan.savings > 0 && (
                <div className={styles.savingsText}>
                  Save £{plan.savings.toFixed(2)}
                </div>
              )}
            </>
          )}
        </div>
        <p className={styles.tierDescription}>{plan.description}</p>
      </div>

      <Button
        asChild={!plan.cta.disabled}
        className={styles.ctaButton}
        disabled={plan.cta.disabled}
        variant={plan.cta.variant || 'primary'}
      >
        {plan.cta.disabled ? (
          <span>{plan.cta.text}</span>
        ) : (
          <Link to={plan.cta.link}>{plan.cta.text}</Link>
        )}
      </Button>

      <div className={styles.featuresList}>
        <h4 className={styles.featuresTitle}>What's included:</h4>
        <ul className={styles.features}>
          {plan.features.map((feature, index) => (
            <li key={index} className={styles.includedFeature}>
              <CheckCircle2 size={16} className={styles.featureIcon} />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};