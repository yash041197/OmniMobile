import React from 'react';
import { Star, Zap, Users, Building2 } from 'lucide-react';
import { PricingCard, PricingPlan } from './PricingCard';
import styles from './PricingGrid.module.css';

interface PricingGridProps {
  billingPeriod: 'monthly' | 'yearly';
  upgradeLink: string;
  className?: string;
}

const calculateYearlyPrice = (monthlyPrice: number) => {
  return parseFloat((monthlyPrice * 12 * 0.83).toFixed(2));
};

const calculateSavings = (monthlyPrice: number) => {
  const yearlyTotal = monthlyPrice * 12;
  const discountedYearly = calculateYearlyPrice(monthlyPrice);
  return parseFloat((yearlyTotal - discountedYearly).toFixed(2));
};

export const PricingGrid = ({
  billingPeriod,
  upgradeLink,
  className,
}: PricingGridProps) => {
  const plans: PricingPlan[] = [
    {
      icon: <Star size={32} />,
      name: 'Free Trial',
      description: 'Get a taste of our core features for 14 days.',
      monthlyPrice: 0.0,
      yearlyPrice: 0.0,
      savings: 0,
      features: [
        'Up to 5 Goals',
        'Up to 3 Shopping Lists',
        'Basic AI Analysis',
        '1 Calendar Sync',
        'Email Support',
      ],
      cta: {
        text: 'Start Free Trial',
        link: '/register',
      },
    },
    {
      icon: <Zap size={32} />,
      name: 'Pro',
      description:
        'Perfect for power users who want unlimited access to all features.',
      monthlyPrice: 19.99,
      yearlyPrice: calculateYearlyPrice(19.99),
      savings: calculateSavings(19.99),
      features: [
        'Unlimited Goals',
        'Unlimited Shopping Lists',
        'Advanced AI Insights',
        '5 Calendar Syncs',
        'Priority Support',
        'Export & Backup',
        'Custom Themes',
      ],
      cta: {
        text: 'Upgrade Now',
        link: upgradeLink,
      },
      isPopular: true,
    },
    {
      icon: <Users size={32} />,
      name: 'Family',
      description:
        'Perfect for households working together on shared goals and lists.',
      monthlyPrice: 49.99,
      yearlyPrice: calculateYearlyPrice(49.99),
      savings: calculateSavings(49.99),
      features: [
        '2 adults and 1 child, additional child you can add by £9.99',
        'Shared Goals & Lists',
        'Family Calendar Sync',
        'Parental Controls',
        'Family Activity Dashboard',
      ],
      cta: {
        text: 'Coming Soon',
        link: '#',
        disabled: true,
        variant: 'outline',
      },
      isComingSoon: true,
    },
    {
      icon: <Building2 size={32} />,
      name: 'Business',
      description:
        'Advanced collaboration and management features for teams and organizations.',
      monthlyPrice: 0,
      yearlyPrice: 0,
      savings: 0,
      features: [
        'Unlimited Team Members',
        'Advanced Analytics',
        'Team Management Tools',
        'SSO Integration',
        'Dedicated Account Manager',
        'Custom Integrations',
      ],
      cta: {
        text: 'Contact Us',
        link: '/contact',
        variant: 'outline',
      },
      isComingSoon: true,
      isContact: true,
    },
  ];

  return (
    <section className={`${styles.pricingSection} ${className || ''}`}>
      <div className={styles.pricingGrid}>
        {plans.map((plan) => (
          <PricingCard
            key={plan.name}
            plan={plan}
            billingPeriod={billingPeriod}
          />
        ))}
      </div>
    </section>
  );
};