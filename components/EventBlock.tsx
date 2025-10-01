import React from 'react';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../helpers/schema';
import { calculateEventTop, calculateEventHeight } from '../helpers/timeUtils';
import { toLocal } from '../helpers/zoneUtils';
import { format, parseISO } from 'date-fns';
import styles from './EventBlock.module.css';

interface EventBlockProps {
  event: Selectable<CalendarEvents>;
  onClick: (event: Selectable<CalendarEvents>) => void;
  onEventAction?: (event: Selectable<CalendarEvents>) => void;
  startHour?: number;
}

export const EventBlock = ({ event, onClick, onEventAction, startHour = 6 }: EventBlockProps) => {
  // If the event already has local timezone dates (from WeeklyCalendarView), use them directly
  // Otherwise, convert from UTC to local timezone
  const startTime = event.startTime instanceof Date 
    ? event.startTime 
    : toLocal(typeof event.startTime === 'string' ? parseISO(event.startTime) : event.startTime);
  const endTime = event.endTime instanceof Date 
    ? event.endTime 
    : toLocal(typeof event.endTime === 'string' ? parseISO(event.endTime) : event.endTime);
  
  // Early return if timezone conversion failed
  if (!startTime || !endTime) {
    console.error('Failed to convert event times to local timezone:', event);
    return null;
  }
  
  const top = calculateEventTop(startTime, startHour);
  const height = calculateEventHeight(startTime, endTime);
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering time slot click
    onClick(event);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onClick(event);
    }
  };

  return (
    <div
      className={styles.eventBlock}
      style={{
        top: `${top}px`,
        height: `${height}px`,
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Event: ${event.title} at ${format(startTime, 'p')}`}
    >
      <div className={styles.eventContent}>
        <div className={styles.eventTitle}>{event.title}</div>
        <div className={styles.eventTime}>
          {format(startTime, 'p')}
          {height > 40 && (
            <>
              <br />
              {format(endTime, 'p')}
            </>
          )}
        </div>
        {event.location && height > 60 && (
          <div className={styles.eventLocation}>{event.location}</div>
        )}
      </div>
    </div>
  );
};