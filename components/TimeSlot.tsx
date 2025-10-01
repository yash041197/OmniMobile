import React from 'react';
import styles from './TimeSlot.module.css';

interface TimeSlotProps {
  time: Date;
  day: Date;
  onClick: (day: Date, time: Date) => void;
  className?: string;
}

export const TimeSlot = ({ time, day, onClick, className }: TimeSlotProps) => {
  const handleClick = () => {
    onClick(day, time);
  };

  return (
    <div 
      className={`${styles.timeSlot} ${className || ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={`Create event at ${time.toLocaleTimeString([], { hour: 'numeric', hour12: true })} on ${day.toLocaleDateString()}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    />
  );
};