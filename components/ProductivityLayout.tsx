import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../helpers/useAuth';
import { AuthLoadingState } from './AuthLoadingState';
import { ProfileMenu } from './ProfileMenu';
import { DesktopNavigation } from './DesktopNavigation';
import { BottomNavigation } from './BottomNavigation';
import styles from './ProductivityLayout.module.css';
import { APP_NAME_SHORT } from '../helpers/branding';

export interface ProductivityLayoutProps {
  children: React.ReactNode;
}

/**
 * A specialized layout for the productivity hub pages.
 * It provides a focused workspace with essential navigation and handles authentication.
 */
export const ProductivityLayout = ({ children }: ProductivityLayoutProps) => {
  const { authState } = useAuth();

  if (authState.type === 'loading') {
    return <AuthLoadingState title="Loading Productivity Hub..." />;
  }

  if (authState.type === 'unauthenticated') {
    // Redirect to login if the user is not authenticated
    return <Navigate to="/login" replace />;
  }

  // Render the productivity workspace for authenticated users
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to="/" className={styles.logo}>
            <img 
              src="https://assets.floot.app/512b2b5f-3423-455b-8671-00c2925023d9/cdcb71f5-124d-45c4-8930-f5aeb13f690a.jpg" 
              alt={`${APP_NAME_SHORT} Logo`} 
              className={styles.logoIcon} 
            />
            <span className={styles.logoText}>{APP_NAME_SHORT}</span>
          </Link>
        </div>
        <div className={styles.headerCenter}>
          <DesktopNavigation />
        </div>
        <div className={styles.headerRight}>
          <ProfileMenu />
        </div>
      </header>
      <main className={styles.mainContent}>{children}</main>
      <BottomNavigation />
    </div>
  );
};