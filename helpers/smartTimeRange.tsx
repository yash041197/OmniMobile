import { addHours, subHours, startOfHour, endOfHour, isBefore, isAfter } from 'date-fns';
import { Selectable } from 'kysely';
import { CalendarEvents } from './schema';

export type TimeRangeView = 'business' | 'extended' | 'full';

export interface TimeRange {
  startHour: number;
  endHour: number;
  label: string;
}

export interface SmartTimeRangeOptions {
  events: Selectable<CalendarEvents>[];
  view: TimeRangeView;
  day?: Date;
}

/**
 * Predefined time range views
 */
export const TIME_RANGE_VIEWS: Record<TimeRangeView, TimeRange> = {
  business: { startHour: 8, endHour: 18, label: 'Business Hours' },
  extended: { startHour: 6, endHour: 22, label: 'Extended Hours' },
  full: { startHour: 0, endHour: 24, label: 'Full Day' }
};

/**
 * Calculate smart time boundaries based on events
 * @deprecated Use calculateSmartTimeBoundaries instead
 */
export function calculateSmartTimeRange(events: Selectable<CalendarEvents>[], day?: Date): { startHour: number; endHour: number } {
  return calculateSmartTimeBoundaries(events, day);
}

/**
 * Calculate smart time boundaries based on events
 */
export function calculateSmartTimeBoundaries(events: Selectable<CalendarEvents>[], day?: Date): { startHour: number; endHour: number } {
  if (!events || events.length === 0) {
    return { startHour: 8, endHour: 18 }; // Default to business hours
  }

  let earliestHour = 24; // Start with impossible value
  let latestHour = -1; // Start with impossible value

  events.forEach(event => {
    try {
      const startTime = new Date(event.startTime);
      const endTime = new Date(event.endTime);

      // If day is specified, only consider events on that day
      if (day && !isSameDay(startTime, day)) {
        return;
      }

      const eventStartHour = startTime.getHours();
      const eventEndHour = endTime.getHours();
      
      // Handle events that end at minute 0 of next hour (don't extend the range)
      const adjustedEndHour = endTime.getMinutes() === 0 ? Math.max(eventEndHour - 1, eventStartHour) : eventEndHour;

      earliestHour = Math.min(earliestHour, eventStartHour);
      latestHour = Math.max(latestHour, adjustedEndHour);
    } catch (error) {
      console.warn('Invalid event time:', event);
    }
  });

  // If no valid events found, return default
  if (earliestHour === 24 || latestHour === -1) {
    return { startHour: 8, endHour: 18 };
  }

  // Add 1 hour buffer before first event and after last event
  const smartStartHour = Math.max(0, earliestHour - 1);
  const smartEndHour = Math.min(24, latestHour + 2); // +2 to ensure events are fully visible

  return { startHour: smartStartHour, endHour: smartEndHour };
}

/**
 * Get optimal time range based on view and events
 */
export function getOptimalTimeRange({ events, view, day }: SmartTimeRangeOptions): TimeRange {
  try {
    const baseRange = TIME_RANGE_VIEWS[view];

    if (!baseRange) {
      console.warn(`Unknown time range view: ${view}, falling back to business hours`);
      return TIME_RANGE_VIEWS.business;
    }

    if (view === 'full') {
      return baseRange;
    }

    // For business and extended views, consider smart boundaries
    const smartBoundaries = calculateSmartTimeBoundaries(events || [], day);
    
    // For business hours, expand to include events but stay within reasonable bounds
    if (view === 'business') {
      const startHour = Math.min(baseRange.startHour, smartBoundaries.startHour);
      const endHour = Math.max(baseRange.endHour, smartBoundaries.endHour);
      
      return {
        startHour: Math.max(0, startHour),
        endHour: Math.min(24, endHour),
        label: baseRange.label
      };
    }
    
    // For extended hours, use smart boundaries within the extended range
    const startHour = Math.max(baseRange.startHour, Math.min(smartBoundaries.startHour, baseRange.endHour - 2));
    const endHour = Math.min(baseRange.endHour, Math.max(smartBoundaries.endHour, baseRange.startHour + 2));

    return {
      startHour: Math.max(0, startHour),
      endHour: Math.min(24, endHour),
      label: baseRange.label
    };
  } catch (error) {
    console.error('Error in getOptimalTimeRange:', error);
    return TIME_RANGE_VIEWS.business; // Safe fallback
  }
}

/**
 * Generate time slots for a specific time range
 */
export function generateTimeSlotsByRange(startHour: number, endHour: number): Date[] {
  const slots: Date[] = [];
  const baseDate = new Date(2000, 0, 1); // Use a fixed date for time slots
  
  for (let hour = startHour; hour < endHour; hour++) {
    slots.push(new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), hour, 0, 0));
  }
  
  return slots;
}

/**
 * Calculate scroll position to first event of the day
 */
export function calculateScrollToFirstEvent(events: Selectable<CalendarEvents>[], day: Date, timeSlotHeight: number = 60, startHour: number = 0): number {
  try {
    if (!events || events.length === 0) {
      return 0;
    }

    const dayEvents = events.filter(event => {
      try {
        const eventDate = new Date(event.startTime);
        return isSameDay(eventDate, day);
      } catch (error) {
        console.warn('Invalid event startTime:', event.startTime);
        return false;
      }
    });

    if (dayEvents.length === 0) {
      return 0;
    }

    // Find the earliest event
    const earliestEvent = dayEvents.reduce((earliest, current) => {
      try {
        const currentStart = new Date(current.startTime);
        const earliestStart = new Date(earliest.startTime);
        return currentStart < earliestStart ? current : earliest;
      } catch (error) {
        console.warn('Error comparing event times:', error);
        return earliest;
      }
    });

    const eventStartTime = new Date(earliestEvent.startTime);
    const hour = eventStartTime.getHours();
    const minutes = eventStartTime.getMinutes();

    // Calculate scroll position relative to the start hour (subtract 1 hour buffer for context)
    const scrollHour = Math.max(0, hour - 1 - startHour);
    return scrollHour * timeSlotHeight + (minutes / 60) * timeSlotHeight;
  } catch (error) {
    console.error('Error in calculateScrollToFirstEvent:', error);
    return 0;
  }
}

/**
 * Calculate scroll position to current time
 */
export function calculateScrollToCurrentTime(timeSlotHeight: number = 60, startHour: number = 0): number {
  try {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();

    if (currentHour < startHour) {
      return 0;
    }

    const hourOffset = currentHour - startHour;
    const minuteOffset = (currentMinutes / 60) * timeSlotHeight;

    return Math.max(0, hourOffset * timeSlotHeight + minuteOffset);
  } catch (error) {
    console.error('Error in calculateScrollToCurrentTime:', error);
    return 0;
  }
}

/**
 * Check if two dates are the same day
 */
function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
}

/**
 * Get collapsible empty hour ranges
 */
export function getCollapsibleRanges(events: Selectable<CalendarEvents>[], startHour: number, endHour: number): { start: number; end: number }[] {
  const occupiedHours = new Set<number>();
  
  events.forEach(event => {
    const startTime = new Date(event.startTime);
    const endTime = new Date(event.endTime);
    
    for (let hour = startTime.getHours(); hour <= endTime.getHours(); hour++) {
      occupiedHours.add(hour);
    }
  });

  const emptyRanges: { start: number; end: number }[] = [];
  let rangeStart: number | null = null;

  for (let hour = startHour; hour < endHour; hour++) {
    if (!occupiedHours.has(hour)) {
      if (rangeStart === null) {
        rangeStart = hour;
      }
    } else {
      if (rangeStart !== null) {
        // Only consider ranges of 2+ hours as collapsible
        if (hour - rangeStart >= 2) {
          emptyRanges.push({ start: rangeStart, end: hour });
        }
        rangeStart = null;
      }
    }
  }

  // Handle range that extends to the end
  if (rangeStart !== null && endHour - rangeStart >= 2) {
    emptyRanges.push({ start: rangeStart, end: endHour });
  }

  return emptyRanges;
}