import React from 'react';
import { Helmet } from 'react-helmet';
import CalendarPage from './calendar';

export default function ProductivityCalendarPage() {
  return (
    <>
      <Helmet>
        <title>Calendar | Productivity Hub | OmniPA</title>
        <meta
          name="description"
          content="Enhanced calendar view with email integration and meeting management."
        />
      </Helmet>
      {/* Reusing the existing calendar page component for consistency */}
      <CalendarPage />
    </>
  );
}