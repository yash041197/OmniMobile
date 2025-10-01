import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Crown, CheckCircle2, XCircle, Info, Users, Building2, Star, Zap } from 'lucide-react';
import { useAuth } from '../helpers/useAuth';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Skeleton } from '../components/Skeleton';
import styles from './settings.subscription.module.css';

const CurrentPlanSkeleton = () => (
  <div className={styles.currentPlanCard}>
    <div className={styles.planHeader}>
      <Skeleton style={{ height: '1.5rem', width: '150px' }} />
      <Skeleton style={{ height: '1.5rem', width: '100px' }} />
    </div>
    <div className={styles.planFeatures}>
      <Skeleton style={{ height: '1.25rem', width: '120px' }} />
      <Skeleton style={{ height: '1.25rem', width: '140px' }} />
      <Skeleton style={{ height: '1.25rem', width: '110px' }} />
      <Skeleton style={{ height: '1.25rem', width: '130px' }} />
    </div>
  </div>
);

const CurrentPlan = () => {
  const { authState } = useAuth();

  if (authState.type === 'loading') {
    return <CurrentPlanSkeleton />;
  }

  if (authState.type === 'unauthenticated') {
    return (
      <div className={`${styles.currentPlanCard} ${styles.unauthenticatedCard}`}>
        <Info size={24} className={styles.unauthenticatedIcon} />
        <p>Please log in to see your subscription details.</p>
      </div>
    );
  }

  const { user } = authState;
  const currentPlan = user.subscriptionPlan || 'Free Trial';
  const status = user.subscriptionStatus || 'Active';
  const isInactive = status.toLowerCase() === 'inactive';

  const features = {
    'Free Trial': { goals: '5', shoppingLists: '3', aiAnalysis: 'Basic', calendarSync: '1' },
    'Pro': { goals: 'Unlimited', shoppingLists: 'Unlimited', aiAnalysis: 'Advanced', calendarSync: '5' },
    'Family': { goals: 'Unlimited', shoppingLists: 'Unlimited', aiAnalysis: 'Advanced', calendarSync: 'Family Shared' },
    'Business': { goals: 'Unlimited', shoppingLists: 'Unlimited', aiAnalysis: 'Advanced', calendarSync: 'Team' },
  };

  const planFeatures = features[currentPlan as keyof typeof features] || features['Free Trial'];

  return (
    <div className={styles.currentPlanCard}>
      <div className={styles.planHeader}>
        <div className={styles.planInfo}>
          <span className={styles.planLabel}>Current Plan</span>
          <Badge variant={isInactive ? 'warning' : 'success'}>{currentPlan}</Badge>
        </div>
        <div className={styles.planInfo}>
          <span className={styles.planLabel}>Status</span>
          <Badge variant={isInactive ? 'warning' : 'success'}>{status}</Badge>
        </div>
      </div>
      <div className={styles.planFeatures}>
        <span>Goals: <strong>{planFeatures.goals}</strong></span>
        <span>Shopping Lists: <strong>{planFeatures.shoppingLists}</strong></span>
        <span>AI Analysis: <strong>{planFeatures.aiAnalysis}</strong></span>
        <span>Calendar Sync: <strong>{planFeatures.calendarSync}</strong></span>
      </div>
    </div>
  );
};

const SettingsSubscriptionPage = () => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  // Pricing calculations
  const calculateYearlyPrice = (monthlyPrice: number) => {
    return (monthlyPrice * 12 * 0.83).toFixed(2);
  };

  const calculateSavings = (monthlyPrice: number) => {
    const yearlyTotal = monthlyPrice * 12;
    const discountedYearly = parseFloat(calculateYearlyPrice(monthlyPrice));
    return (yearlyTotal - discountedYearly).toFixed(2);
  };

  const proPricing = {
    monthly: 19.99,
    yearly: parseFloat(calculateYearlyPrice(19.99)),
    savings: parseFloat(calculateSavings(19.99))
  };

  const familyPricing = {
    monthly: 49.99,
    yearly: parseFloat(calculateYearlyPrice(49.99)),
    savings: parseFloat(calculateSavings(49.99))
  };

  return (
    <>
      <Helmet>
        <title>Subscription & Billing - Settings</title>
        <meta name="description" content="Manage your subscription and billing details." />
      </Helmet>
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <Crown size={32} className={styles.headerIcon} />
          <h1>Subscription & Billing</h1>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Current Plan Status</h2>
          <CurrentPlan />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Available Plans</h2>

          {/* Billing Toggle */}
          <div className={styles.billingToggleSection}>
            <div className={styles.billingToggle}>
              <button
                className={`${styles.toggleButton} ${billingPeriod === 'monthly' ? styles.active : ''}`}
                onClick={() => setBillingPeriod('monthly')}
              >
                Monthly
              </button>
              <button
                className={`${styles.toggleButton} ${billingPeriod === 'yearly' ? styles.active : ''}`}
                onClick={() => setBillingPeriod('yearly')}
              >
                Yearly
                <span className={styles.savingsBadge}>Save 17%</span>
              </button>
            </div>
          </div>

          <div className={styles.pricingGrid}>
            {/* Free Trial Card */}
            <div className={styles.pricingCard}>
              <div className={styles.cardHeader}>
                <div className={styles.tierIcon}>
                  <Star size={32} />
                </div>
                <h3 className={styles.tierName}>Free Trial</h3>
                <div className={styles.tierPricing}>
                  <span className={styles.price}>£0.00</span>
                  <span className={styles.pricePeriod}>/ {billingPeriod === 'yearly' ? 'year' : 'month'}</span>
                </div>
                
                <p className={styles.tierDescription}>
                  Get a taste of our core features for 14 days.
                </p>
              </div>

              <Button className={styles.tierButton}>
                Start Free Trial
              </Button>

              <div className={styles.featuresList}>
                <h4 className={styles.featuresTitle}>What's included:</h4>
                <ul className={styles.featureList}>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Up to 5 Goals</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Up to 3 Shopping Lists</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Basic AI Analysis</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>1 Calendar Sync</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Email Support</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Pro Card */}
            <div className={`${styles.pricingCard} ${styles.popularCard}`}>
              <Badge variant="default" className={styles.tierBadge}>
                Most Popular
              </Badge>
              
              <div className={styles.cardHeader}>
                <div className={styles.tierIcon}>
                  <Zap size={32} />
                </div>
                <h3 className={styles.tierName}>Pro</h3>
                <div className={styles.tierPricing}>
                  {billingPeriod === 'yearly' && (
                    <div className={styles.originalPrice}>
                      <span className={styles.strikethrough}>£{(proPricing.monthly * 12).toFixed(2)}</span>
                      <span className={styles.pricePeriod}>/ year</span>
                    </div>
                  )}
                  <div className={styles.currentPrice}>
                    <span className={styles.price}>
                      £{billingPeriod === 'yearly' ? proPricing.yearly.toFixed(2) : proPricing.monthly.toFixed(2)}
                    </span>
                    <span className={styles.pricePeriod}>/ {billingPeriod === 'yearly' ? 'year' : 'month'}</span>
                  </div>
                  {billingPeriod === 'yearly' && (
                    <div className={styles.savingsText}>
                      Save £{proPricing.savings.toFixed(2)}
                    </div>
                  )}
                </div>
                
                <p className={styles.tierDescription}>
                  Perfect for power users who want unlimited access to all features.
                </p>
              </div>

              <Button className={styles.tierButton}>
                Upgrade Now
              </Button>

              <div className={styles.featuresList}>
                <h4 className={styles.featuresTitle}>Everything in Free Trial, plus:</h4>
                <ul className={styles.featureList}>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Unlimited Goals</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Unlimited Shopping Lists</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Advanced AI Insights</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>5 Calendar Syncs</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Priority Support</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Export & Backup</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Custom Themes</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Family Card */}
            <div className={styles.pricingCard}>
              <Badge variant="secondary" className={styles.tierBadge}>
                Coming Soon
              </Badge>
              
              <div className={styles.cardHeader}>
                <div className={styles.tierIcon}>
                  <Users size={32} />
                </div>
                <h3 className={styles.tierName}>Family</h3>
                <div className={styles.tierPricing}>
                  {billingPeriod === 'yearly' && (
                    <div className={styles.originalPrice}>
                      <span className={styles.strikethrough}>£{(familyPricing.monthly * 12).toFixed(2)}</span>
                      <span className={styles.pricePeriod}>/ year</span>
                    </div>
                  )}
                  <div className={styles.currentPrice}>
                    <span className={styles.price}>
                      £{billingPeriod === 'yearly' ? familyPricing.yearly.toFixed(2) : familyPricing.monthly.toFixed(2)}
                    </span>
                    <span className={styles.pricePeriod}>/ {billingPeriod === 'yearly' ? 'year' : 'month'}</span>
                  </div>
                  {billingPeriod === 'yearly' && (
                    <div className={styles.savingsText}>
                      Save £{familyPricing.savings.toFixed(2)}
                    </div>
                  )}
                </div>
                
                <p className={styles.tierDescription}>
                  Perfect for households working together on shared goals and lists.
                </p>
              </div>

              <Button variant="outline" className={styles.tierButton} disabled>
                Coming Soon
              </Button>

              <div className={styles.featuresList}>
                <h4 className={styles.featuresTitle}>Everything in Pro, plus:</h4>
                <ul className={styles.featureList}>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>2 adults and 1 child, additional child you can add by £9.99</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Shared Goals & Lists</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Family Calendar Sync</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Parental Controls</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Family Activity Dashboard</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Business Card */}
            <div className={styles.pricingCard}>
              <Badge variant="secondary" className={styles.tierBadge}>
                Coming Soon
              </Badge>
              
              <div className={styles.cardHeader}>
                <div className={styles.tierIcon}>
                  <Building2 size={32} />
                </div>
                <h3 className={styles.tierName}>Business</h3>
                <div className={styles.tierPricing}>
                  <span className={styles.price} style={{ opacity: 0, height: 0, overflow: 'hidden' }}>Contact Us</span>
                  <span className={styles.pricePeriod} style={{ opacity: 0, height: 0, overflow: 'hidden' }}>for pricing</span>
                </div>
                
                <p className={styles.tierDescription}>
                  Advanced collaboration and management features for teams and organizations.
                </p>
              </div>

              <Button variant="outline" className={styles.tierButton}>
                Contact Us
              </Button>

              <div className={styles.featuresList}>
                <h4 className={styles.featuresTitle}>Everything in Family, plus:</h4>
                <ul className={styles.featureList}>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Unlimited Team Members</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Advanced Analytics</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Team Management Tools</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>SSO Integration</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Dedicated Account Manager</span>
                  </li>
                  <li className={styles.included}>
                    <CheckCircle2 size={16} className={styles.featureIcon} />
                    <span>Custom Integrations</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default SettingsSubscriptionPage;