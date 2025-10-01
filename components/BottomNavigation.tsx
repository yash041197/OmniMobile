import React from 'react';
import { NavLink } from 'react-router-dom';
import { getNavigationItemsForRole } from '../helpers/navigationItems';
import { useFeatureFlags } from '../helpers/useFeatureFlags';
import { useAuth } from '../helpers/useAuth';
import styles from './BottomNavigation.module.css';

export interface BottomNavigationProps {
  className?: string;
}

export const BottomNavigation = ({ className }: BottomNavigationProps) => {
  const { isFeatureEnabled } = useFeatureFlags();
  const { authState } = useAuth();
  const userRole = authState.type === 'authenticated' ? authState.user.role : undefined;
  
  const navigationItems = getNavigationItemsForRole(userRole, isFeatureEnabled);
  
  return (
    <nav className={`${styles.navContainer} ${className || ''}`}>
      {navigationItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`
          }
          end={item.to === '/'}
        >
          <item.icon className={styles.icon} size={24} />
          <span className={styles.label}>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};