import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './Select';
import { Button } from './Button';
import { Plus } from 'lucide-react';
import { GoalStatus, GoalPriority, GoalStatusArrayValues, GoalPriorityArrayValues } from '../helpers/schema';
import { GoalSortBy, SortOrder } from '../endpoints/goals_GET.schema';
import styles from './GoalsControls.module.css';

interface GoalsControlsProps {
  filters: {
    status?: GoalStatus;
    priority?: GoalPriority;
  };
  sorting: {
    sortBy: GoalSortBy;
    sortOrder: SortOrder;
  };
  onFilterChange: <K extends 'status' | 'priority'>(key: K, value: (GoalStatus | GoalPriority | 'all')) => void;
  onSortChange: (value: string) => void;
  onOpenCreateGoal: () => void;
  onOpenCreateAction: () => void;
  className?: string;
}

export const GoalsControls: React.FC<GoalsControlsProps> = ({
  filters,
  sorting,
  onFilterChange,
  onSortChange,
  onOpenCreateGoal,
  onOpenCreateAction,
  className,
}) => {
  return (
    <div className={`${styles.controlsContainer} ${className || ''}`}>
      <div className={styles.filterGroup}>
        <Select
          value={filters.status || 'all'}
          onValueChange={(value: GoalStatus | 'all') =>
            onFilterChange('status', value)
          }
        >
          <SelectTrigger className={styles.selectTrigger}>
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {GoalStatusArrayValues.map((status) => (
              <SelectItem key={status} value={status}>
                {status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.priority || 'all'}
          onValueChange={(value: GoalPriority | 'all') =>
            onFilterChange('priority', value)
          }
        >
          <SelectTrigger className={styles.selectTrigger}>
            <SelectValue placeholder="All Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            {GoalPriorityArrayValues.map((priority) => (
              <SelectItem key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={`${sorting.sortBy}-${sorting.sortOrder}`}
          onValueChange={onSortChange}
        >
          <SelectTrigger className={styles.selectTrigger}>
            <SelectValue placeholder="Newest First" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt-desc">Newest First</SelectItem>
            <SelectItem value="createdAt-asc">Oldest First</SelectItem>
            <SelectItem value="dueDate-asc">Due Date (Asc)</SelectItem>
            <SelectItem value="dueDate-desc">Due Date (Desc)</SelectItem>
            <SelectItem value="priority-asc">Priority (Low to High)</SelectItem>
            <SelectItem value="priority-desc">Priority (High to Low)</SelectItem>
            <SelectItem value="title-asc">Title (A-Z)</SelectItem>
            <SelectItem value="title-desc">Title (Z-A)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className={styles.addButtonGroup}>
        <Button onClick={onOpenCreateGoal}>
          <Plus size={16} />
          Add Goal
        </Button>
        <Button variant="outline" onClick={onOpenCreateAction}>
          <Plus size={16} />
          Add Action
        </Button>
      </div>
    </div>
  );
};