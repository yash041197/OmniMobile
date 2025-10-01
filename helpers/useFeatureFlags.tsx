import React, { createContext, useContext, useMemo } from 'react';
import { useAuth } from './useAuth';
import { User } from './User';

// --- Feature Flag Definitions ---

type FeatureFlag = {
  name: FeatureFlagName;
  description: string;
  // Globally enable/disable the feature. If false, all other rules are ignored.
  enabled: boolean;
  // Percentage of users (0-100) for whom the feature is enabled.
  // A simple hashing of user ID is used for consistent assignment.
  rolloutPercentage?: number;
  // A specific list of user IDs for whom the feature is enabled, bypassing percentage rollout.
  enabledUserIds?: number[];
};

export const FEATURE_FLAGS = {
  PRODUCTIVITY_HUB: 'productivityHub',
  PRODUCTIVITY_HUB_OVERVIEW_TAB: 'productivityHubOverviewTab',
  PRODUCTIVITY_HUB_CALENDAR_TAB: 'productivityHubCalendarTab',
  PRODUCTIVITY_HUB_GOALS_TAB: 'productivityHubGoalsTab',
  PRODUCTIVITY_HUB_EMAIL_TAB: 'productivityHubEmailTab',
} as const;

export type FeatureFlagName = typeof FEATURE_FLAGS[keyof typeof FEATURE_FLAGS];

// --- Feature Flag Configuration ---
// This is the single source of truth for all feature flags.
// It can be updated to manage feature rollouts.

const featureFlagsConfig: Record<FeatureFlagName, FeatureFlag> = {
  [FEATURE_FLAGS.PRODUCTIVITY_HUB]: {
    name: FEATURE_FLAGS.PRODUCTIVITY_HUB,
    description: 'Enables the main Productivity Hub, including navigation links and the base page.',
    enabled: true,
    rolloutPercentage: 100, // Fully rolled out
    enabledUserIds: [],
  },
  [FEATURE_FLAGS.PRODUCTIVITY_HUB_OVERVIEW_TAB]: {
    name: FEATURE_FLAGS.PRODUCTIVITY_HUB_OVERVIEW_TAB,
    description: 'Enables the "Overview" tab within the Productivity Hub.',
    enabled: true,
    rolloutPercentage: 100,
    enabledUserIds: [],
  },
  [FEATURE_FLAGS.PRODUCTIVITY_HUB_CALENDAR_TAB]: {
    name: FEATURE_FLAGS.PRODUCTIVITY_HUB_CALENDAR_TAB,
    description: 'Enables the "Calendar" tab within the Productivity Hub.',
    enabled: true,
    rolloutPercentage: 100,
    enabledUserIds: [],
  },
  [FEATURE_FLAGS.PRODUCTIVITY_HUB_GOALS_TAB]: {
    name: FEATURE_FLAGS.PRODUCTIVITY_HUB_GOALS_TAB,
    description: 'Enables the "Goals" tab within the Productivity Hub.',
    enabled: true,
    rolloutPercentage: 50, // Example: 50% rollout
    enabledUserIds: [1, 42], // Example: specific users
  },
  [FEATURE_FLAGS.PRODUCTIVITY_HUB_EMAIL_TAB]: {
    name: FEATURE_FLAGS.PRODUCTIVITY_HUB_EMAIL_TAB,
    description: 'Enables the "Email" tab within the Productivity Hub.',
    enabled: true,
    rolloutPercentage: 100,
    enabledUserIds: [],
  },
};

// --- Helper Logic ---

/**
 * A simple hashing function to get a consistent number between 0 and 99 for a given user ID.
 * This ensures a user is consistently assigned to the same bucket for percentage rollouts.
 * @param userId The user's numeric ID.
 * @returns A number between 0 and 99.
 */
const getUserBucket = (userId: number): number => {
  // Simple modulo operation for distribution. More complex hashing can be used if needed.
  return userId % 100;
};

const checkFeatureFlag = (flagName: FeatureFlagName, user?: User | null): boolean => {
  const flag = featureFlagsConfig[flagName];

  if (!flag) {
    console.warn(`[FeatureFlags] Feature flag "${flagName}" not found in configuration.`);
    return false;
  }

  // 1. Check if the feature is globally disabled.
  if (!flag.enabled) {
    return false;
  }

  // 2. If no user is provided, we can't evaluate user-specific rules.
  // The feature is considered disabled for non-authenticated users.
  if (!user) {
    return false;
  }

  // 3. Check if the user is explicitly included in the enabled list.
  if (flag.enabledUserIds && flag.enabledUserIds.includes(user.id)) {
    return true;
  }

  // 4. Check percentage-based rollout.
  if (flag.rolloutPercentage !== undefined) {
    if (flag.rolloutPercentage >= 100) {
      return true; // Fully rolled out
    }
    if (flag.rolloutPercentage <= 0) {
      return false; // Rolled out to 0% (unless in enabledUserIds)
    }
    const userBucket = getUserBucket(user.id);
    return userBucket < flag.rolloutPercentage;
  }

  // 5. Default case: if enabled is true but no rollout rules are defined,
  // we assume it's enabled for all authenticated users.
  return true;
};


// --- React Context and Hook ---

type FeatureFlagsContextType = {
  isFeatureEnabled: (flagName: FeatureFlagName) => boolean;
};

const FeatureFlagsContext = createContext<FeatureFlagsContextType | undefined>(undefined);

export const FeatureFlagsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authState } = useAuth();
  const user = authState.type === 'authenticated' ? authState.user : undefined;

  const contextValue = useMemo(() => ({
    isFeatureEnabled: (flagName: FeatureFlagName) => checkFeatureFlag(flagName, user),
  }), [user]);

  return (
    <FeatureFlagsContext.Provider value={contextValue}>
      {children}
    </FeatureFlagsContext.Provider>
  );
};

/**
 * Custom hook to check if a feature is enabled for the current user.
 * @returns An object with the `isFeatureEnabled` function.
 *
 * @example
 * const { isFeatureEnabled } = useFeatureFlags();
 * if (isFeatureEnabled(FEATURE_FLAGS.PRODUCTIVITY_HUB)) {
 *   // Render the new feature
 * }
 */
export const useFeatureFlags = (): FeatureFlagsContextType => {
  const context = useContext(FeatureFlagsContext);
  if (context === undefined) {
    throw new Error('useFeatureFlags must be used within a FeatureFlagsProvider');
  }
  return context;
};