import React from 'react';
import styles from './PrivacyPolicyContent.module.css';

type PrivacyPolicySectionProps = {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  variant?: 'default' | 'contact' | 'summary';
  className?: string;
};

export const PrivacyPolicySection = ({ 
  icon, 
  title, 
  children, 
  variant = 'default',
  className 
}: PrivacyPolicySectionProps) => {
  const sectionClass = variant === 'contact' 
    ? styles.contactCard 
    : variant === 'summary' 
    ? styles.executiveSummary 
    : styles.sectionCard;

  const iconClass = variant === 'contact' 
    ? styles.contactIcon 
    : variant === 'summary' 
    ? styles.summaryIcon 
    : styles.sectionIcon;

  const titleClass = variant === 'contact' 
    ? styles.contactTitle 
    : variant === 'summary' 
    ? styles.summaryTitle 
    : styles.sectionTitle;

  const contentClass = variant === 'summary' 
    ? styles.summaryContent 
    : styles.sectionContent;

  return (
    <div className={`${sectionClass} ${styles.animateOnScroll} ${className ?? ''}`}>
      <div className={iconClass}>
        {icon}
        {variant !== 'summary' && variant !== 'contact' && <div className={styles.iconGlow}></div>}
      </div>
      <div className={contentClass}>
        <h2 className={titleClass}>{title}</h2>
        {children}
      </div>
    </div>
  );
};

type SubsectionProps = {
  title: string;
  children: React.ReactNode;
};

export const Subsection = ({ title, children }: SubsectionProps) => (
  <div className={styles.subsection}>
    <h3 className={styles.subsectionTitle}>{title}</h3>
    {children}
  </div>
);

type SpecialBoxProps = {
  children: React.ReactNode;
  variant: 'company' | 'highlight' | 'action';
};

export const SpecialBox = ({ children, variant }: SpecialBoxProps) => {
  const className = variant === 'company' 
    ? styles.companyBox 
    : variant === 'highlight' 
    ? styles.highlightBox 
    : styles.actionBox;

  return <div className={className}>{children}</div>;
};