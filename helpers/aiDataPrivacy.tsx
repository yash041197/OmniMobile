import { Selectable } from "kysely";
import { Goals, TravelGoals, ShoppingLists, CalendarEvents } from "./schema";

/**
 * Defines the level of redaction to be applied to the data.
 * - minimal: Redacts only highly sensitive PII like emails and phone numbers.
 * - standard: Redacts all common PII (names, addresses) and pseudonymizes key identifiers.
 * - aggressive: Redacts a wider range of potentially identifying information, including dates and locations.
 */
export type RedactionLevel = 'minimal' | 'standard' | 'aggressive';

/**
 * A map to store the original values of pseudonymized or redacted data.
 * The key is the placeholder (e.g., "[USER_NAME_1]") and the value is the original data (e.g., "Jane Doe").
 * This allows for re-hydrating AI responses with the original data.
 */
export type AnonymizationMap = Map<string, string>;

type SanitizationResult<T> = {
  sanitizedData: T;
  anonymizationMap: AnonymizationMap;
};

// --- PII Detection Regex ---
const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_REGEX = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
// A simple regex for street addresses. This is a best-effort approach.
const ADDRESS_REGEX = /\d+\s+([a-zA-Z]+|[a-zA-Z]+\s[a-zA-Z]+)\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Court|Ct|Lane|Ln)\b/gi;

// --- Core Sanitization Logic ---

let placeholderId = 1;
const getPlaceholder = (type: string) => `[${type}_${placeholderId++}]`;

/**
 * Recursively traverses an object or array and applies a sanitization function to all string values.
 * @param data The data to traverse (object, array, string, etc.).
 * @param sanitizeFn The function to apply to each string.
 * @returns The sanitized data.
 */
function traverseAndSanitize(data: any, sanitizeFn: (text: string) => string): any {
  if (typeof data === 'string') {
    return sanitizeFn(data);
  }
  if (Array.isArray(data)) {
    return data.map(item => traverseAndSanitize(item, sanitizeFn));
  }
  if (data !== null && typeof data === 'object' && !(data instanceof Date)) {
    const newObj: { [key: string]: any } = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        newObj[key] = traverseAndSanitize(data[key], sanitizeFn);
      }
    }
    return newObj;
  }
  return data;
}

/**
 * Creates a sanitization function that redacts PII based on the specified level and user context.
 * @param level The redaction level.
 * @param anonymizationMap The map to store original values.
 * @param userContext Optional user-specific data like name to aid in redaction.
 * @returns A function that takes a string and returns its sanitized version.
 */
function createSanitizer(
  level: RedactionLevel,
  anonymizationMap: AnonymizationMap,
  userContext: { userName?: string } = {}
): (text: string) => string {
  return (text: string): string => {
    let sanitizedText = text;

    // Always redact emails and phone numbers
    sanitizedText = sanitizedText.replace(EMAIL_REGEX, (match) => {
      const placeholder = getPlaceholder('EMAIL');
      anonymizationMap.set(placeholder, match);
      return placeholder;
    });

    sanitizedText = sanitizedText.replace(PHONE_REGEX, (match) => {
      const placeholder = getPlaceholder('PHONE');
      anonymizationMap.set(placeholder, match);
      return placeholder;
    });

    if (level === 'standard' || level === 'aggressive') {
      // Redact user's name
      if (userContext.userName) {
        const nameRegex = new RegExp(`\\b${userContext.userName}\\b`, 'gi');
        sanitizedText = sanitizedText.replace(nameRegex, (match) => {
          const placeholder = getPlaceholder('USER_NAME');
          if (!Array.from(anonymizationMap.values()).includes(match)) {
            anonymizationMap.set(placeholder, match);
          }
          return placeholder;
        });
      }
      // Redact addresses
      sanitizedText = sanitizedText.replace(ADDRESS_REGEX, (match) => {
        const placeholder = getPlaceholder('ADDRESS');
        anonymizationMap.set(placeholder, match);
        return placeholder;
      });
    }

    if (level === 'aggressive') {
      // Redact all capitalized words (potential names/locations) not at the start of a sentence
      sanitizedText = sanitizedText.replace(/(?<=\s)\b[A-Z][a-z]+\b/g, (match) => {
        // Avoid redacting common words that might be capitalized mid-sentence
        const commonWords = new Set(['I', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
        if (commonWords.has(match)) return match;
        
        const placeholder = getPlaceholder('ENTITY');
        anonymizationMap.set(placeholder, match);
        return placeholder;
      });
    }

    return sanitizedText;
  };
}

// --- Public API ---

/**
 * Sanitizes various types of data structures before sending them to an AI service.
 * It redacts PII and pseudonymizes sensitive information, returning the sanitized
 * data and a map to reverse the process.
 *
 * @param data The input data (e.g., goals, text, chat messages).
 * @param level The desired level of redaction.
 * @param userContext Optional context about the user (e.g., name) to improve redaction accuracy.
 * @returns An object containing the sanitized data and an anonymization map.
 */
export function sanitizeForAI<T>(
  data: T,
  level: RedactionLevel,
  userContext: { userName?: string } = {}
): SanitizationResult<T> {
  const anonymizationMap: AnonymizationMap = new Map();
  placeholderId = 1; // Reset counter for each call to ensure consistent placeholders

  const sanitizer = createSanitizer(level, anonymizationMap, userContext);
  const sanitizedData = traverseAndSanitize(data, sanitizer);

  return { sanitizedData, anonymizationMap };
}

/**
 * Re-hydrates data with original values using the anonymization map.
 * Useful for restoring PII in AI responses before displaying them to the user.
 *
 * @param data The data containing placeholders (e.g., an AI-generated string).
 * @param anonymizationMap The map generated by `sanitizeForAI`.
 * @returns The data with placeholders replaced by their original values.
 */
export function rehydrateData<T>(data: T, anonymizationMap: AnonymizationMap): T {
  if (!anonymizationMap || anonymizationMap.size === 0) {
    return data;
  }

  const rehydrateFn = (text: string): string => {
    let rehydratedText = text;
    for (const [placeholder, originalValue] of anonymizationMap.entries()) {
      // Use a regex to replace all instances of the placeholder
      const placeholderRegex = new RegExp(placeholder.replace(/\[/g, '\\[').replace(/\]/g, '\\]'), 'g');
      rehydratedText = rehydratedText.replace(placeholderRegex, originalValue);
    }
    return rehydratedText;
  };

  return traverseAndSanitize(data, rehydrateFn);
}


// --- Type-specific Summary Generators ---

/**
 * Generates a concise, anonymized summary of a user's goals.
 * @param goals An array of user goals.
 * @returns A string summary suitable for AI context.
 */
export function generateAnonymizedGoalsSummary(goals: Selectable<Goals>[]): string {
  if (!goals || goals.length === 0) {
    return "The user has no goals.";
  }
  const summary = goals.map((goal, index) =>
    `Goal ${index + 1}: [GOAL_TITLE_${index+1}] (Status: ${goal.status || 'N/A'}, Priority: ${goal.priority || 'N/A'})`
  ).join('\n');
  return `User's current goals:\n${summary}`;
}

/**
 * Generates a concise, anonymized summary of a user's travel plans.
 * @param travelPlans An array of user travel plans.
 * @returns A string summary suitable for AI context.
 */
export function generateAnonymizedTravelSummary(travelPlans: Selectable<TravelGoals>[]): string {
  if (!travelPlans || travelPlans.length === 0) {
    return "The user has no travel plans.";
  }
  const summary = travelPlans.map((plan, index) =>
    `Travel Plan ${index + 1}: Destination [DESTINATION_${index+1}] for ${plan.travelers} people.`
  ).join('\n');
  return `User's current travel plans:\n${summary}`;
}