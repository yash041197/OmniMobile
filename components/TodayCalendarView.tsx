import React, { useRef, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTodayEvents } from '../endpoints/calendar/events/today_GET.schema';
import { postUpdateEvent } from '../endpoints/calendar/events/update_POST.schema';
import { postDeleteEvent } from '../endpoints/calendar/events/delete_POST.schema';
import { useRespondToEvent } from '../helpers/useCalendarEvents';
import { CalendarEventActionDialog } from './CalendarEventActionDialog';
import { TimeRangeControls } from './TimeRangeControls';
import { TimeGrid } from './TimeGrid';
import { Skeleton } from './Skeleton';
import { Button } from './Button';
import { XCircle, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../helpers/schema';
import { toast } from 'sonner';
import { 
  TimeRangeView, 
  getOptimalTimeRange, 
  calculateScrollToFirstEvent, 
  calculateScrollToCurrentTime 
} from '../helpers/smartTimeRange';
import { 
  generateTimeSlotsByRange, 
  calculateEventTop, 
  calculateEventHeight, 
  TIME_SLOT_HEIGHT,
  getEventsForDay 
} from '../helpers/timeUtils';
import styles from './TodayCalendarView.module.css';

type TodayCalendarViewProps = {
  className?: string;
  onEventClick: (event: Selectable<CalendarEvents>) => void;
  existingEvents?: Selectable<CalendarEvents>[];
};

export const TodayCalendarView = ({ className, onEventClick, existingEvents }: TodayCalendarViewProps) => {
  const [selectedEvent, setSelectedEvent] = React.useState<Selectable<CalendarEvents> | null>(null);
  const [isActionDialogOpen, setIsActionDialogOpen] = React.useState(false);
  const [timeRangeView, setTimeRangeView] = useState<TimeRangeView>('business');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { } = useRespondToEvent(); // Import for potential future use
  const today = new Date();

  const { data: events, isFetching, error } = useQuery({
    queryKey: ['calendar', 'events', 'today'],
    queryFn: () => getTodayEvents(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => postDeleteEvent({ eventId: id }),
    onSuccess: () => {
      toast.success('Event deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['calendar', 'events'] });
    },
    onError: (error) => {
      toast.error(`Failed to delete event: ${error.message}`);
    },
  });

  // Get optimal time range based on events
  const timeRange = React.useMemo(() => {
    if (!events) return { startHour: 8, endHour: 18, label: 'Business Hours' };
    try {
      return getOptimalTimeRange({
        events: events || [],
        view: timeRangeView,
        day: today
      });
    } catch (error) {
      console.error('Error calculating time range:', error);
      return { startHour: 8, endHour: 18, label: 'Business Hours' };
    }
  }, [events, timeRangeView, today]);

  const timeSlots = React.useMemo(() => {
    return generateTimeSlotsByRange(timeRange.startHour, timeRange.endHour);
  }, [timeRange]);

  const todayEvents = React.useMemo(() => {
    if (!events) return [];
    return getEventsForDay(events, today);
  }, [events, today]);

  // Auto-scroll functionality
  useEffect(() => {
    if (!scrollContainerRef.current || !events || isFetching) return;

    const scrollContainer = scrollContainerRef.current;
    let scrollPosition = 0;

    if (todayEvents.length > 0) {
      // Scroll to first event
      scrollPosition = calculateScrollToFirstEvent(todayEvents, today, TIME_SLOT_HEIGHT);
    } else {
      // Scroll to current time
      scrollPosition = calculateScrollToCurrentTime(TIME_SLOT_HEIGHT, timeRange.startHour);
    }

    // Smooth scroll to calculated position
    scrollContainer.scrollTo({
      top: scrollPosition,
      behavior: 'smooth'
    });
  }, [events, timeRange, todayEvents, isFetching]);

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEventAction = (event: Selectable<CalendarEvents>) => {
    setSelectedEvent(event);
    setIsActionDialogOpen(true);
  };

  const handleActionSuccess = () => {
    // Dialog will close automatically, queries will be invalidated by the mutation
  };

  const canRespondToEvent = (event: Selectable<CalendarEvents>) => {
    const attendees = Array.isArray(event.attendees) ? event.attendees : [];
    const userAttendee = attendees.find((a: any) => !a.organizer) as any;
    return userAttendee && !userAttendee?.responseStatus;
  };

  const calculateEventPosition = (event: Selectable<CalendarEvents>) => {
    const startTime = new Date(event.startTime);
    const endTime = new Date(event.endTime);
    
    const top = calculateEventTop(startTime) - (timeRange.startHour * TIME_SLOT_HEIGHT);
    const height = calculateEventHeight(startTime, endTime);
    
    return { top: Math.max(0, top), height };
  };

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerIcon}>
            <Calendar size={24} />
          </div>
          <div>
            <h3 className={styles.title}>Today's Schedule</h3>
            <p className={styles.date}>{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
          </div>
        </div>
        <TimeRangeControls
          currentView={timeRangeView}
          onViewChange={setTimeRangeView}
          className={styles.timeRangeControls}
        />
      </div>

      {isFetching && (
        <div className={styles.loadingSkeleton}>
          <TimeGridSkeleton />
        </div>
      )}
      
      {error && (
        <div className={styles.error}>
          Error loading today's events: {(error as Error).message}
        </div>
      )}

      {events && (
        <div className={styles.calendarContainer}>
          <div className={styles.calendarGrid}>
            <TimeGrid startHour={timeRange.startHour} endHour={timeRange.endHour} />
            <div 
              ref={scrollContainerRef}
              className={styles.eventsColumn}
            >
              <div className={styles.eventsContainer}>
                <div 
                  className={styles.eventsGrid}
                  style={{ height: `${timeSlots.length * TIME_SLOT_HEIGHT}px` }}
                >
                  {/* Current time indicator */}
                  <CurrentTimeIndicator 
                    startHour={timeRange.startHour} 
                    endHour={timeRange.endHour} 
                  />
                  
                  {/* Events */}
                  {todayEvents.map((event) => {
                    const { top, height } = calculateEventPosition(event);
                    return (
                      <div
                        key={event.id}
                        className={styles.eventCard}
                        style={{ top: `${top}px`, height: `${height}px` }}
                        onClick={() => onEventClick(event)}
                      >
                        <div className={styles.eventTime}>
                          <Clock size={14} />
                          <span>{format(new Date(event.startTime), 'h:mm a')}</span>
                        </div>
                        <div className={styles.eventContent}>
                          <h4 className={styles.eventTitle}>{event.title}</h4>
                          {event.description && (
                            <p className={styles.eventDescription}>{event.description}</p>
                          )}
                          {event.location && (
                            <p className={styles.eventLocation}>{event.location}</p>
                          )}
                        </div>
                        <div className={styles.eventActions}>
                          {canRespondToEvent(event) && (
                            <Button 
                              variant="primary" 
                              size="sm" 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                handleEventAction(event); 
                              }}
                              className={styles.respondButton}
                            >
                              Respond
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon-sm" 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleDelete(event.id); 
                            }}
                            className={styles.deleteButton}
                          >
                            <XCircle size={14} />
                          </Button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Empty state */}
                  {todayEvents.length === 0 && (
                    <div className={styles.noEvents}>
                      <div className={styles.noEventsIcon}>
                        <Calendar size={48} />
                      </div>
                      <h4>No events today</h4>
                      <p>You have a clear schedule for today. Time to relax or plan something new!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <CalendarEventActionDialog
        event={selectedEvent}
        isOpen={isActionDialogOpen}
        onOpenChange={setIsActionDialogOpen}
        onSuccess={handleActionSuccess}
      />
    </div>
  );
};

const CurrentTimeIndicator = ({ startHour, endHour }: { startHour: number; endHour: number }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  const hour = currentTime.getHours();
  const minutes = currentTime.getMinutes();

  // Don't show indicator if current time is outside the visible range
  if (hour < startHour || hour >= endHour) {
    return null;
  }

  const top = (hour - startHour) * TIME_SLOT_HEIGHT + (minutes / 60) * TIME_SLOT_HEIGHT;

  return (
    <div className={styles.currentTimeIndicator} style={{ top: `${top}px` }}>
      <div className={styles.currentTimeDot} />
      <div className={styles.currentTimeLine} />
      <div className={styles.currentTimeLabel}>
        {format(currentTime, 'h:mm a')}
      </div>
    </div>
  );
};

const TimeGridSkeleton = () => (
  <div className={styles.skeletonContainer}>
    <div className={styles.calendarGrid}>
      <div className={styles.timeGridSkeleton}>
        {[...Array(8)].map((_, i) => (
          <div key={i} className={styles.timeSlotSkeleton}>
            <Skeleton style={{ width: '60px', height: '16px' }} />
          </div>
        ))}
      </div>
      <div className={styles.eventsColumnSkeleton}>
        {[...Array(3)].map((_, i) => (
          <Skeleton 
            key={i} 
            style={{ 
              width: '100%', 
              height: `${60 + i * 30}px`, 
              marginBottom: 'var(--spacing-4)' 
            }} 
          />
        ))}
      </div>
    </div>
  </div>
);