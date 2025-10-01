import React from 'react';
import { NavLink } from 'react-router-dom';
import { getNavigationItemsForRole } from '../helpers/navigationItems';
import { useFeatureFlags } from '../helpers/useFeatureFlags';
import { useAuth } from '../helpers/useAuth';
import styles from './DesktopNavigation.module.css';

export interface DesktopNavigationProps {
  className?: string;
}

export const DesktopNavigation = ({ className }: DesktopNavigationProps) => {
  const { isFeatureEnabled } = useFeatureFlags();
  const { authState } = useAuth();
  const userRole = authState.type === 'authenticated' ? authState.user.role : undefined;
  
  const navigationItems = getNavigationItemsForRole(userRole, isFeatureEnabled);
  
  return (
    <nav className={`${styles.navContainer} ${className || ''}`}>
      <ul className={styles.navList}>
        {navigationItems.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
              end={item.to === '/'}
            >
              <item.icon className={styles.icon} size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};