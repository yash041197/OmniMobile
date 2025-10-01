import type { LucideIcon } from 'lucide-react';
import { Home, Target, Bot, ShoppingCart, Plane, Shield, Calendar, FileText } from 'lucide-react';
import type { UserRole } from './schema';
import { FEATURE_FLAGS, type FeatureFlagName } from './useFeatureFlags';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const navigationItems: NavItem[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/goals', label: 'Goal & Actions', icon: Target },
  { to: '/chat', label: 'Your PA', icon: Bot },
  { to: '/shopping', label: 'Shopping', icon: ShoppingCart },
  { to: '/travel', label: 'Travel', icon: Plane },
];

export const adminNavigationItems: NavItem[] = [
  { to: '/admin', label: 'Admin', icon: Shield },
  { to: '/settings/privacy', label: 'Privacy & Compliance', icon: FileText },
];

export const productivityNavigationItem: NavItem = {
  to: '/productivity',
  label: 'Productivity',
  icon: Calendar,
};

export const getNavigationItemsForRole = (
  userRole?: UserRole,
  isFeatureEnabled?: (flagName: FeatureFlagName) => boolean
): NavItem[] => {
  let items = [...navigationItems];
  
  // Update Home navigation based on authentication status
  if (userRole) {
    // User is authenticated - Home should point to dashboard
    items = items.map(item => 
      item.to === '/' ? { ...item, to: '/dashboard' } : item
    );
  }
  
  // Replace "Goal & Actions" with "Productivity" if feature flag is enabled
  if (isFeatureEnabled && isFeatureEnabled(FEATURE_FLAGS.PRODUCTIVITY_HUB)) {
    items = items.map(item => 
      item.to === '/goals' ? productivityNavigationItem : item
    );
  }
  
  // Admin items are no longer added to main navigation
  // They are only accessible through the profile menu
  
  return items;
};