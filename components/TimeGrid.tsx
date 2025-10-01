import React from 'react';
import { generateTimeSlots, generateTimeSlotsByRange, formatTimeSlot } from '../helpers/timeUtils';
import styles from './TimeGrid.module.css';

interface TimeGridProps {
  startHour?: number;
  endHour?: number;
}

export const TimeGrid = ({ startHour, endHour }: TimeGridProps) => {
  const timeSlots = startHour !== undefined && endHour !== undefined 
    ? generateTimeSlotsByRange(startHour, endHour)
    : generateTimeSlots();

  return (
    <div className={styles.timeGrid}>
      <div className={styles.timeGridHeader}>
        {/* Empty space above time labels to align with day headers */}
      </div>
      <div className={styles.timeLabels}>
        {timeSlots.map((time, index) => (
          <div key={index} className={styles.timeLabel}>
            <span className={styles.timeText}>
              {formatTimeSlot(time)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};