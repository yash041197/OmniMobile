import React from 'react';
import { Button } from './Button';
import { Sparkles, Camera, Plus } from 'lucide-react';
import styles from './GoalsHeader.module.css';

interface GoalsHeaderProps {
  onAnalyzeGoals: () => void;
  isAnalyzing: boolean;
  onOpenVisionAi: () => void;
  onOpenCreateGoal: () => void;
  onOpenCreateAction: () => void;
  className?: string;
}

export const GoalsHeader: React.FC<GoalsHeaderProps> = ({
  onAnalyzeGoals,
  isAnalyzing,
  onOpenVisionAi,
  onOpenCreateGoal,
  onOpenCreateAction,
  className,
}) => {
  return (
    <header className={`${styles.header} ${className || ''}`}>
      <h1 className={styles.title}>
        <span className={styles.titleGradient}>Goal & Actions</span>
      </h1>
      <div className={styles.headerActions}>
        <Button variant="secondary" onClick={onAnalyzeGoals} disabled={isAnalyzing}>
          <Sparkles size={16} />
          {isAnalyzing ? 'Analyzing...' : 'AI Insights'}
        </Button>
        <Button variant="secondary" onClick={onOpenVisionAi}>
          <Camera size={16} />
          Import from Image
        </Button>
        <Button onClick={onOpenCreateGoal}>
          <Plus size={16} />
          Add Goal
        </Button>
        <Button variant="outline" onClick={onOpenCreateAction}>
          <Plus size={16} />
          Add Action
        </Button>
      </div>
    </header>
  );
};