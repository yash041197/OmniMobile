import React from 'react';
import { Button } from './Button';
import { Clock, Calendar, Sun } from 'lucide-react';
import { TimeRangeView, TIME_RANGE_VIEWS } from '../helpers/smartTimeRange';
import styles from './TimeRangeControls.module.css';

interface TimeRangeControlsProps {
  currentView: TimeRangeView;
  onViewChange: (view: TimeRangeView) => void;
  className?: string;
}

const VIEW_ICONS = {
  business: Sun,
  extended: Clock,
  full: Calendar
};

export const TimeRangeControls = ({ currentView, onViewChange, className }: TimeRangeControlsProps) => {
  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.label}>Time Range:</div>
      <div className={styles.controls}>
        {(Object.keys(TIME_RANGE_VIEWS) as TimeRangeView[]).map((view) => {
          const Icon = VIEW_ICONS[view];
          const isActive = currentView === view;
          
          return (
            <Button
              key={view}
              variant={isActive ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange(view)}
              className={`${styles.viewButton} ${isActive ? styles.active : ''}`}
            >
              <Icon size={16} />
              {TIME_RANGE_VIEWS[view].label}
            </Button>
          );
        })}
      </div>
    </div>
  );
};