import { format, startOfWeek, addDays, addHours, isSameDay, parseISO } from 'date-fns';

/**
 * Format a Date object to YYYY-MM-DD string format for API calls
 */
export function formatDateToYYYYMMDD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generate time slots for the calendar (6AM to 11PM) - Legacy function
 * Use generateTimeSlotsByRange from smartTimeRange for dynamic ranges
 */
export function generateTimeSlots(): Date[] {
  const slots: Date[] = [];
  const baseDate = new Date(2000, 0, 1); // Use a fixed date for time slots
  
  for (let hour = 6; hour <= 23; hour++) {
    slots.push(new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), hour, 0, 0));
  }
  
  return slots;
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
 * Get the time slot height in pixels (each hour = 60px)
 */
export const TIME_SLOT_HEIGHT = 60;

/**
 * Calculate the top position for an event based on its start time and time range
 * Note: startTime should already be converted to local timezone using toLocal() from zoneUtils
 */
export function calculateEventTop(startTime: Date, startHour: number = 6): number {
  const hour = startTime.getHours();
  const minutes = startTime.getMinutes();
  
  // If event is before start hour, position it at the top
  if (hour < startHour) return 0;
  
  // Calculate position based on hour and minutes relative to start hour
  const hourOffset = hour - startHour;
  const minuteOffset = (minutes / 60) * TIME_SLOT_HEIGHT;
  
  return Math.max(0, hourOffset * TIME_SLOT_HEIGHT + minuteOffset);
}

/**
 * Calculate the height for an event based on its duration
 * Note: Both startTime and endTime should already be converted to local timezone using toLocal() from zoneUtils
 */
export function calculateEventHeight(startTime: Date, endTime: Date): number {
  const durationMs = endTime.getTime() - startTime.getTime();
  const durationHours = durationMs / (1000 * 60 * 60);
  
  // Minimum height of 30px for very short events
  return Math.max(30, durationHours * TIME_SLOT_HEIGHT);
}

/**
 * Format time for display in time slots
 */
export function formatTimeSlot(date: Date): string {
  return format(date, 'ha').toLowerCase();
}

/**
 * Create a date with specific time for a given day
 */
export function createDateWithTime(day: Date, hour: number, minute: number = 0): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute, 0);
}

/**
 * Check if a time is within business hours (6AM - 11PM)
 */
export function isWithinBusinessHours(date: Date): boolean {
  const hour = date.getHours();
  return hour >= 6 && hour <= 23;
}

/**
 * Get events for a specific day
 */
export function getEventsForDay(events: any[], day: Date): any[] {
  return events.filter(event => {
    const eventDate = typeof event.startTime === 'string' 
      ? parseISO(event.startTime) 
      : event.startTime;
    return isSameDay(eventDate, day);
  });
}

/**
 * Fix week start date calculation to ensure proper Monday start
 */
export function getWeekStartDate(currentDate: Date): Date {
  return startOfWeek(currentDate, { weekStartsOn: 1 });
}

/**
 * Generate week days array
 */
export function getWeekDays(weekStartDate: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStartDate, i));
}