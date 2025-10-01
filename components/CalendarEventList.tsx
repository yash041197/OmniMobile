import React from 'react';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../helpers/schema';
import { Button } from './Button';
import { Skeleton } from './Skeleton';
import { Badge } from './Badge';
import { 
  Clock, 
  MapPin, 
  Video, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Circle,
  Calendar,
  Check,
  X,
  HelpCircle
} from 'lucide-react';
import { format, isToday, isTomorrow, isYesterday } from 'date-fns';
import styles from './CalendarEventList.module.css';

interface CalendarEventListProps {
  events?: Selectable<CalendarEvents>[];
  isLoading?: boolean;
  onEdit?: (event: Selectable<CalendarEvents>) => void;
  onDelete?: (event: Selectable<CalendarEvents>) => void;
  onEventAction?: (event: Selectable<CalendarEvents>) => void;
  isCompact?: boolean;
}

export const CalendarEventList = ({ 
  events, 
  isLoading, 
  onEdit, 
  onDelete, 
  onEventAction,
  isCompact = false 
}: CalendarEventListProps) => {
  const getStatusIcon = (status?: string | null) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return <CheckCircle2 size={14} className={styles.statusConfirmed} />;
      case 'tentative':
        return <AlertCircle size={14} className={styles.statusTentative} />;
      case 'busy':
        return <Circle size={14} className={styles.statusBusy} />;
      default:
        return <Circle size={14} className={styles.statusDefault} />;
    }
  };

  const getStatusLabel = (status?: string | null) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'Confirmed';
      case 'tentative':
        return 'Tentative';
      case 'busy':
        return 'Busy';
      default:
        return 'Scheduled';
    }
  };

  const formatEventTime = (startTime: Date | string, endTime: Date | string) => {
    const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
    const end = typeof endTime === 'string' ? new Date(endTime) : endTime;
    
    if (isToday(start)) {
      return `${format(start, 'h:mm a')} - ${format(end, 'h:mm a')}`;
    } else if (isTomorrow(start)) {
      return `Tomorrow, ${format(start, 'h:mm a')}`;
    } else if (isYesterday(start)) {
      return `Yesterday, ${format(start, 'h:mm a')}`;
    } else {
      return `${format(start, 'MMM d, h:mm a')}`;
    }
  };

  const formatEventDate = (startTime: Date | string) => {
    const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
    
    if (isToday(start)) {
      return 'Today';
    } else if (isTomorrow(start)) {
      return 'Tomorrow';
    } else if (isYesterday(start)) {
      return 'Yesterday';
    } else {
      return format(start, 'MMM d');
    }
  };

  const hasVideoMeeting = (event: Selectable<CalendarEvents>) => {
    return event.meetingUrl || 
           event.description?.includes('zoom.us') ||
           event.description?.includes('meet.google.com') ||
           event.description?.includes('teams.microsoft.com');
  };

  const getJoinMeetingUrl = (event: Selectable<CalendarEvents>) => {
    if (event.meetingUrl) return event.meetingUrl;
    
    // Extract meeting URLs from description
    const description = event.description || '';
    const zoomMatch = description.match(/https:\/\/[^\s]*zoom\.us[^\s]*/);
    const meetMatch = description.match(/https:\/\/meet\.google\.com[^\s]*/);
    const teamsMatch = description.match(/https:\/\/[^\s]*teams\.microsoft\.com[^\s]*/);
    
    return zoomMatch?.[0] || meetMatch?.[0] || teamsMatch?.[0];
  };

  const handleJoinMeeting = (event: Selectable<CalendarEvents>) => {
    const meetingUrl = getJoinMeetingUrl(event);
    if (meetingUrl) {
      window.open(meetingUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const canRespondToEvent = (event: Selectable<CalendarEvents>) => {
    // Check if this is a meeting invitation that can be responded to
    const attendees = Array.isArray(event.attendees) ? event.attendees : [];
    const userAttendee = attendees.find((a: any) => !a.organizer) as any;
    return userAttendee && !userAttendee?.responseStatus;
  };

  const getMeetingResponseStatus = (event: Selectable<CalendarEvents>) => {
    const attendees = Array.isArray(event.attendees) ? event.attendees : [];
    const userAttendee = attendees.find((a: any) => !a.organizer) as any;
    return userAttendee?.responseStatus || null;
  };

  const getResponseStatusBadge = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
        return <Badge variant="success" className={styles.responseBadge}><Check size={12} /> Accepted</Badge>;
      case 'declined':
        return <Badge variant="destructive" className={styles.responseBadge}><X size={12} /> Declined</Badge>;
      case 'tentative':
        return <Badge variant="warning" className={styles.responseBadge}><HelpCircle size={12} /> Tentative</Badge>;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className={`${styles.eventList} ${isCompact ? styles.compact : ''}`}>
        {[...Array(3)].map((_, i) => (
          <div key={i} className={styles.eventSkeleton}>
            <div className={styles.eventSkeletonHeader}>
              <Skeleton style={{ width: '60%', height: '1.25rem' }} />
              <Skeleton style={{ width: '80px', height: '1rem' }} />
            </div>
            <div className={styles.eventSkeletonContent}>
              <Skeleton style={{ width: '40%', height: '0.875rem' }} />
              <Skeleton style={{ width: '30%', height: '0.875rem' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className={`${styles.emptyState} ${isCompact ? styles.compact : ''}`}>
        <Calendar size={32} className={styles.emptyIcon} />
        <p className={styles.emptyText}>No events scheduled</p>
        <p className={styles.emptySubtext}>Your calendar is clear for now</p>
      </div>
    );
  }

  return (
    <div className={`${styles.eventList} ${isCompact ? styles.compact : ''}`}>
      {events.map((event) => (
        <div key={event.id} className={styles.eventItem}>
          <div className={styles.eventHeader}>
            <div className={styles.eventTitleRow}>
              <h4 className={styles.eventTitle}>{event.title}</h4>
              <div className={styles.eventStatus}>
                {getStatusIcon(event.status)}
                <span className={styles.statusLabel}>{getStatusLabel(event.status)}</span>
              </div>
            </div>
            <div className={styles.eventMeta}>
              <div className={styles.eventTime}>
                <Clock size={14} />
                <span>{formatEventTime(event.startTime, event.endTime)}</span>
              </div>
              {!isCompact && (
                <div className={styles.eventDate}>
                  <span>{formatEventDate(event.startTime)}</span>
                </div>
              )}
            </div>
          </div>

          {event.location && (
            <div className={styles.eventLocation}>
              <MapPin size={14} />
              <span>{event.location}</span>
            </div>
          )}

          {event.description && !isCompact && (
            <div className={styles.eventDescription}>
              <p>{event.description.substring(0, 100)}{event.description.length > 100 ? '...' : ''}</p>
            </div>
          )}

          <div className={styles.eventActions}>
            {hasVideoMeeting(event) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleJoinMeeting(event)}
                className={styles.joinButton}
              >
                <Video size={14} />
                Join Meeting
              </Button>
            )}

            {canRespondToEvent(event) && onEventAction && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onEventAction(event)}
                className={styles.respondButton}
              >
                Respond
              </Button>
            )}

            {getMeetingResponseStatus(event) && (
              <div className={styles.responseStatus}>
                {getResponseStatusBadge(getMeetingResponseStatus(event))}
              </div>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit?.(event)}
              className={styles.detailsButton}
            >
              <ExternalLink size={14} />
              {isCompact ? 'Details' : 'View Details'}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};