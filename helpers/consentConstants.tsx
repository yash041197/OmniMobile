/**
 * This helper file contains pure constants and types related to user consent.
 * It is designed to be free of React hooks, endpoint imports, or other side effects
 * to prevent circular dependencies within the application's consent management system.
 * Updated to include email AI processing consent.
 */

// Array of all possible consent types. Using `as const` allows us to infer a strict union type.
export const consentTypes = [
  'ai_chat',
  'goal_analysis',
  'mood_insights',
  'travel_planning',
  'email_ai_processing',
] as const;

// A union type representing all possible consent types, derived from the consentTypes array.
export type ConsentType = (typeof consentTypes)[number];

// The latest version identifier for our consent documents.
// This should be updated whenever there's a material change to the terms or policies.
export const LATEST_CONSENT_VERSION = '1.1.0';

// A mapping of consent types to their user-facing titles and descriptions.
// This provides a single source of truth for UI text related to consents.
export const consentDetails: Record<ConsentType, { title: string; description: string }> = {
  ai_chat: {
    title: 'AI Chat and Assistance',
    description: 'Allow our AI to process your conversations to provide assistance, answer questions, and help you manage your tasks. Your chat data will be used to improve the AI\'s performance.',
  },
  goal_analysis: {
    title: 'AI-Powered Goal Analysis',
    description: 'Enable AI to analyze your goals, track progress, and offer personalized insights and suggestions to help you achieve them more effectively. This involves processing your goal titles and descriptions.',
  },
  mood_insights: {
    title: 'AI-Driven Mood Pattern Insights',
    description: 'Permit our AI to analyze your mood logs to identify patterns, provide summaries, and offer insights into your emotional well-being. All data is anonymized before processing.',
  },
  travel_planning: {
    title: 'AI Travel Suggestions',
    description: 'Let our AI assist with your travel planning by processing your destination preferences, budget, and traveler information to provide personalized recommendations and itineraries.',
  },
  email_ai_processing: {
    title: 'AI Email Analysis',
    description: 'Allow our AI to analyze your email content to provide summaries, categorization, and insights. Email content is anonymized before processing and used to improve productivity features.',
  },
};