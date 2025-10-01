import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';
import styles from './ProtectedRoute.module.css';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { authState } = useAuth();
  const location = useLocation();

  if (authState.type === 'loading') {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingContent}>
          <img
            src="https://assets.floot.app/512b2b5f-3423-455b-8671-00c2925023d9/cdcb71f5-124d-45c4-8930-f5aeb13f690a.jpg"
            alt="OMNI Logo"
            className={styles.loadingLogo}
          />
          <div className={styles.loadingText}>Loading OMNI...</div>
        </div>
      </div>
    );
  }

  if (authState.type === 'unauthenticated') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};