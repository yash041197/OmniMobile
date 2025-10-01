import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button } from './Button';
import { Badge } from './Badge';
import { Skeleton } from './Skeleton';
import { Lightbulb, Zap, Clock, AlertTriangle } from 'lucide-react';
import { postSchedulingSuggestions, Suggestion } from '../endpoints/ai/scheduling_suggestions_POST.schema';
import { format, addDays } from 'date-fns';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../helpers/schema';
import styles from './SmartScheduling.module.css';

interface SmartSchedulingProps {
  className?: string;
  startTime: Date;
  endTime: Date;
  onSuggestionSelect: (start: Date, end: Date) => void;
  existingEvents: Selectable<CalendarEvents>[];
}

const quickScheduleOptions = [
  { label: '30 min', duration: 30 },
  { label: '1 hr', duration: 60 },
  { label: '2 hr', duration: 120 },
];

export const SmartScheduling = ({
  className,
  startTime,
  endTime,
  onSuggestionSelect,
  existingEvents,
}: SmartSchedulingProps) => {
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);

  const {
    mutate: findSlots,
    data: suggestionsData,
    isPending,
    error,
  } = useMutation({
    mutationFn: postSchedulingSuggestions,
  });

  const handleFindSlots = (duration: number) => {
    setSelectedDuration(duration);
    findSlots({
      duration,
      timeRange: {
        start: new Date(),
        end: addDays(new Date(), 7), // Search within the next 7 days
      },
      meetingType: 'General',
    });
  };

  const conflictingEvent = existingEvents.find(
    (event) =>
      new Date(event.startTime) < endTime && new Date(event.endTime) > startTime
  );

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.header}>
        <Lightbulb size={20} className={styles.headerIcon} />
        <h3 className={styles.title}>Smart Scheduling</h3>
      </div>

      {conflictingEvent && (
        <div className={styles.conflictWarning}>
          <AlertTriangle size={18} className={styles.conflictIcon} />
          <div>
            <p className={styles.conflictTitle}>Scheduling Conflict</p>
            <p className={styles.conflictDetails}>
              This time overlaps with "{conflictingEvent.title}".
            </p>
          </div>
        </div>
      )}

      <div className={styles.quickSchedule}>
        <p className={styles.quickScheduleLabel}>Find best slot for a:</p>
        <div className={styles.quickScheduleButtons}>
          {quickScheduleOptions.map(({ label, duration }) => (
            <Button
              key={duration}
              variant="outline"
              size="sm"
              onClick={() => handleFindSlots(duration)}
              disabled={isPending && selectedDuration === duration}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {isPending && (
        <div className={styles.suggestionsContainer}>
          <p className={styles.suggestionsTitle}>
            <Zap size={16} /> Finding optimal times...
          </p>
          <div className={styles.suggestionsGrid}>
            <Skeleton className={styles.suggestionSkeleton} />
            <Skeleton className={styles.suggestionSkeleton} />
            <Skeleton className={styles.suggestionSkeleton} />
          </div>
        </div>
      )}

      {error && (
        <div className={styles.error}>
          <p>Could not fetch suggestions: {error.message}</p>
        </div>
      )}

      {suggestionsData && suggestionsData.suggestions.length > 0 && (
        <div className={styles.suggestionsContainer}>
          <p className={styles.suggestionsTitle}>
            <Zap size={16} /> Here are some suggestions:
          </p>
          <div className={styles.suggestionsGrid}>
            {suggestionsData.suggestions.map((suggestion, index) => (
              <button
                key={index}
                className={styles.suggestionCard}
                onClick={() => onSuggestionSelect(suggestion.startTime, suggestion.endTime)}
              >
                <div className={styles.suggestionTime}>
                  <Clock size={14} />
                  <span>{format(suggestion.startTime, 'p')}</span>
                </div>
                <p className={styles.suggestionDate}>{format(suggestion.startTime, 'MMM d')}</p>
                <Badge variant="secondary" className={styles.suggestionReasoning}>
                  {suggestion.reasoning}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      )}

      {suggestionsData && suggestionsData.suggestions.length === 0 && (
        <div className={styles.noSuggestions}>
          <p>No ideal slots found for the selected duration.</p>
        </div>
      )}
    </div>
  );
};