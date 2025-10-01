import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../helpers/schema';
import { getWeekEvents } from '../endpoints/calendar/events/week_GET.schema';
import { useRespondToEvent } from '../helpers/useCalendarEvents';
import { CalendarEventActionDialog } from './CalendarEventActionDialog';
import { Skeleton } from './Skeleton';
import { TimeGrid } from './TimeGrid';
import { TimeSlot } from './TimeSlot';
import { EventBlock } from './EventBlock';
import { TimeRangeControls } from './TimeRangeControls';
import { format, isToday } from 'date-fns';
import { 
  generateTimeSlots, 
  generateTimeSlotsByRange,
  getEventsForDay, 
  getWeekStartDate, 
  getWeekDays,
  createDateWithTime,
  formatDateToYYYYMMDD
} from '../helpers/timeUtils';
import { toLocal } from '../helpers/zoneUtils';
import { 
  TimeRangeView, 
  getOptimalTimeRange, 
  calculateScrollToFirstEvent, 
  calculateScrollToCurrentTime 
} from '../helpers/smartTimeRange';
import styles from './WeeklyCalendarView.module.css';

type WeeklyCalendarViewProps = {
  className?: string;
  currentDate: Date;
  onEventClick: (event: Selectable<CalendarEvents>) => void;
  onTimeSlotClick?: (day: Date, time: Date) => void;
  existingEvents?: Selectable<CalendarEvents>[];
  defaultTimeRangeView?: TimeRangeView;
};

export const WeeklyCalendarView = ({ 
  className, 
  currentDate, 
  onEventClick,
  onTimeSlotClick,
  existingEvents,
  defaultTimeRangeView = 'business'
}: WeeklyCalendarViewProps) => {
  const [selectedEvent, setSelectedEvent] = React.useState<Selectable<CalendarEvents> | null>(null);
  const [isActionDialogOpen, setIsActionDialogOpen] = React.useState(false);
  const [timeRangeView, setTimeRangeView] = useState<TimeRangeView>(defaultTimeRangeView);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const weekStartDate = getWeekStartDate(currentDate);
  const { } = useRespondToEvent(); // Import for potential future use

  const { data: events, isFetching, error } = useQuery({
    queryKey: ['calendar', 'events', 'week', format(weekStartDate, 'yyyy-MM-dd')],
    queryFn: () => getWeekEvents({ weekOf: formatDateToYYYYMMDD(weekStartDate) }),
  });

  const weekDays = useMemo(() => getWeekDays(weekStartDate), [weekStartDate]);
  
  const timeRange = useMemo(() => {
    try {
      return getOptimalTimeRange({ 
        events: events || [], 
        view: timeRangeView 
      });
    } catch (error) {
      console.error('Error calculating time range:', error);
      return { startHour: 8, endHour: 18, label: 'Business Hours' };
    }
  }, [events, timeRangeView]);
  
  const timeSlots = useMemo(() => {
    return generateTimeSlotsByRange(timeRange.startHour, timeRange.endHour);
  }, [timeRange.startHour, timeRange.endHour]);

  // Auto-scroll functionality
  useEffect(() => {
    if (!scrollContainerRef.current || !events) return;

    const scrollToPosition = () => {
      const container = scrollContainerRef.current;
      if (!container) return;

      let scrollTop = 0;

      // Try to scroll to first event of today
      const todayEvents = events.filter(event => {
        const eventDate = new Date(event.startTime);
        return isToday(eventDate);
      });

      if (todayEvents.length > 0) {
        scrollTop = calculateScrollToFirstEvent(todayEvents, new Date(), 60, timeRange.startHour);
      } else {
        // Fallback to current time if no events today
        scrollTop = calculateScrollToCurrentTime(60, timeRange.startHour);
      }

      // Smooth scroll to calculated position
      container.scrollTo({
        top: Math.max(0, scrollTop - 60), // Add some padding
        behavior: 'smooth'
      });
    };

    // Delay scroll to ensure DOM is ready
    const timeoutId = setTimeout(scrollToPosition, 100);
    return () => clearTimeout(timeoutId);
  }, [events, timeRange.startHour]);

  const handleTimeSlotClick = (day: Date, time: Date) => {
    if (onTimeSlotClick) {
      const dateTime = createDateWithTime(day, time.getHours(), time.getMinutes());
      onTimeSlotClick(day, dateTime);
    }
  };

  const handleEventAction = (event: Selectable<CalendarEvents>) => {
    setSelectedEvent(event);
    setIsActionDialogOpen(true);
  };

  const handleActionSuccess = () => {
    // Dialog will close automatically, queries will be invalidated by the mutation
  };

  if (error) {
    return (
      <div className={`${styles.container} ${className || ''}`}>
        <div className={styles.error}>
          Error loading events: {(error as Error).message}
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${className || ''}`}>
      {/* Time Range Controls */}
      <TimeRangeControls 
        currentView={timeRangeView}
        onViewChange={setTimeRangeView}
        className={styles.timeRangeControls}
      />
      
      <div className={styles.calendarGrid}>
        {/* Time grid on the left */}
        <TimeGrid startHour={timeRange.startHour} endHour={timeRange.endHour} />
        
        {/* Main calendar content */}
        <div className={styles.calendarContent}>
          {/* Day headers */}
          <div className={styles.dayHeaders}>
            {weekDays.map(day => (
              <div key={day.toString()} className={styles.dayHeader}>
                <span className={styles.dayName}>{format(day, 'eee')}</span>
                <span className={`${styles.dayNumber} ${isToday(day) ? styles.today : ''}`}>
                  {format(day, 'd')}
                </span>
              </div>
            ))}
          </div>
          
          {/* Time slots and events grid */}
          <div className={styles.timeSlotGrid} ref={scrollContainerRef}>
            {isFetching && <GridSkeleton />}
            {!isFetching && weekDays.map(day => {
              // Convert events to local timezone before filtering by day
              const localEvents = events ? events.map(event => ({
                ...event,
                startTime: toLocal(event.startTime),
                endTime: toLocal(event.endTime)
              })).filter(event => event.startTime && event.endTime) : [];
              
              const dayEvents = getEventsForDay(localEvents, day);
              
              return (
                <div key={day.toString()} className={`${styles.dayColumn} ${isToday(day) ? styles.todayColumn : ''}`}>
                  {/* Time slots for this day */}
                  {timeSlots.map((time, timeIndex) => (
                    <TimeSlot
                      key={timeIndex}
                      time={time}
                      day={day}
                      onClick={handleTimeSlotClick}
                    />
                  ))}
                  
                  {/* Events positioned absolutely within this day column */}
                  <div className={styles.eventsContainer}>
                    {dayEvents.map(event => (
                      <EventBlock
                        key={event.id}
                        event={event}
                        onClick={onEventClick}
                        onEventAction={handleEventAction}
                        startHour={timeRange.startHour}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <CalendarEventActionDialog
        event={selectedEvent}
        isOpen={isActionDialogOpen}
        onOpenChange={setIsActionDialogOpen}
        onSuccess={handleActionSuccess}
      />
    </div>
  );
};

const GridSkeleton = () => (
  <div className={styles.skeletonContainer}>
    {[...Array(7)].map((_, dayIndex) => (
      <div key={dayIndex} className={styles.dayColumn}>
        {[...Array(6)].map((_, eventIndex) => (
          <div key={eventIndex} className={styles.skeletonEvent}>
            <Skeleton style={{ height: '40px', marginBottom: 'var(--spacing-2)' }} />
          </div>
        ))}
      </div>
    ))}
  </div>
);