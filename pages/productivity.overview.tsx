import React from 'react';
import { Helmet } from 'react-helmet';
import { TodaysGoals } from '../components/TodaysGoals';
import { TodaysActions } from '../components/TodaysActions';
import { CalendarWidget } from '../components/CalendarWidget';
import { EmailSummaryWidget } from '../components/EmailSummaryWidget';
import styles from './productivity.overview.module.css';

export default function ProductivityOverviewPage() {
  return (
    <>
      <Helmet>
        <title>Overview | Productivity Hub | OmniPA</title>
        <meta
          name="description"
          content="A smart dashboard combining today's goals, actions, calendar events, and email summary." />

      </Helmet>
      <div className={styles.overviewContainer}>
        <div className={styles.column}>
          <TodaysGoals />
          <TodaysActions />
        </div>
        <div className={styles.column}>
          <CalendarWidget />
          <EmailSummaryWidget />
        </div>
      </div>
    </>);

}