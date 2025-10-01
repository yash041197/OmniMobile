import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../helpers/schema';
import { useCalendar } from '../helpers/CalendarProvider';
import { useGoogleCalendarSync } from '../helpers/useGoogleCalendarSync';
import { useGoogleCalendarConnection } from '../helpers/useGoogleCalendarConnection';
import { useRespondToEvent } from '../helpers/useCalendarEvents';
import { CalendarEventList } from './CalendarEventList';
import { CalendarEventActionDialog } from './CalendarEventActionDialog';
import { Button } from './Button';
import { Skeleton } from './Skeleton';
import { Calendar, RefreshCw, ArrowRight } from 'lucide-react';
import { isToday } from 'date-fns';
import styles from './CalendarWidget.module.css';

export const CalendarWidget = ({ className }: { className?: string }) => {
  const [isUpcomingVisible, setUpcomingVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Selectable<CalendarEvents> | null>(null);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const { handleSync, syncMutation, isConnected, isCheckingConnection } = useGoogleCalendarSync();
  const { connectMutation } = useGoogleCalendarConnection();
  const { } = useRespondToEvent(); // Import for potential future use

  // Use centralized calendar data
  const { todayEvents, weekEvents } = useCalendar();

  const upcomingEvents = weekEvents.data?.filter(event => !isToday(new Date(event.startTime)));

  const handleConnect = () => {
    connectMutation.mutate({});
  };

  const handleEventAction = (event: Selectable<CalendarEvents>) => {
    setSelectedEvent(event);
    setIsActionDialogOpen(true);
  };

  const handleActionDialogClose = () => {
    setIsActionDialogOpen(false);
    setSelectedEvent(null);
  };

  const handleActionSuccess = () => {
    // Dialog will close automatically, queries will be invalidated by the mutation
  };

  const isLoading = todayEvents.isLoading || (isUpcomingVisible && weekEvents.isLoading);
  const error = todayEvents.error || weekEvents.error;

  return (
    <div className={`${styles.widgetContainer} ${className || ''}`}>
      <header className={styles.header}>
        <div className={styles.titleContainer}>
          <Calendar size={20} className={styles.titleIcon} />
          <h3 className={styles.title}>My Calendar</h3>
        </div>
        <div className={styles.actions}>
          {isConnected ? (
            <Button 
              variant="ghost" 
              size="icon-sm" 
              onClick={handleSync} 
              disabled={syncMutation.isPending || isCheckingConnection}
              aria-label="Sync Google Calendar"
            >
              <RefreshCw size={16} className={syncMutation.isPending ? styles.syncingIcon : ''} />
            </Button>
          ) : (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleConnect}
              disabled={connectMutation.isPending || isCheckingConnection}
            >
              Connect
            </Button>
          )}
          <Button asChild variant="link" size="sm" className={styles.viewAllLink}>
            <Link to="/calendar">
              View All <ArrowRight size={14} />
            </Link>
          </Button>
        </div>
      </header>

      <div className={styles.content}>
        {!isConnected && !isCheckingConnection && (
          <div className={styles.connectionPrompt}>
            <p>Connect your Google Calendar to see your events here.</p>
            <Button 
              variant="primary" 
              size="sm" 
              onClick={handleConnect}
              disabled={connectMutation.isPending}
            >
              {connectMutation.isPending ? 'Connecting...' : 'Connect Google Calendar'}
            </Button>
          </div>
        )}
        
        <section>
          <h4 className={styles.sectionTitle}>Today's Events</h4>
          {error && <div className={styles.error}>Error: {(error as Error).message}</div>}
          <CalendarEventList
            events={todayEvents.data as Selectable<CalendarEvents>[] | undefined}
            isLoading={todayEvents.isLoading}
            onEdit={() => {}} 
            onDelete={() => {}}
            onEventAction={handleEventAction}
            isCompact={true}
          />
        </section>

        <div className={styles.separator}></div>

        <section>
          <button className={styles.upcomingToggle} onClick={() => setUpcomingVisible(!isUpcomingVisible)}>
            <h4 className={styles.sectionTitle}>Upcoming</h4>
            <ArrowRight size={16} className={`${styles.toggleIcon} ${isUpcomingVisible ? styles.toggled : ''}`} />
          </button>
          {isUpcomingVisible && (
            <div className={styles.upcomingContent}>
              {weekEvents.error && <div className={styles.error}>Error: {(weekEvents.error as Error).message}</div>}
              <CalendarEventList
                events={upcomingEvents as Selectable<CalendarEvents>[] | undefined}
                isLoading={weekEvents.isLoading}
                onEdit={() => {}}
                onDelete={() => {}}
                onEventAction={handleEventAction}
                isCompact={true}
              />
            </div>
          )}
        </section>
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