import React from 'react';
import { Selectable } from 'kysely';
import { Goals } from '../helpers/schema';
import { GoalStats } from './GoalStats';
import styles from './GoalsStatsSection.module.css';

interface GoalsStatsSectionProps {
  goals: Selectable<Goals>[];
  todaysGoals: Selectable<Goals>[];
  isLoading: boolean;
  className?: string;
}

export const GoalsStatsSection: React.FC<GoalsStatsSectionProps> = ({
  goals,
  todaysGoals,
  isLoading,
  className,
}) => {
  return (
    <div className={`${styles.statsWrapper} ${className || ''}`}>
      <GoalStats goals={goals} todaysGoals={todaysGoals} isLoading={isLoading} />
    </div>
  );
};