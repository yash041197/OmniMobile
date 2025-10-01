import React from 'react';
import { Helmet } from 'react-helmet';
import GoalsPage from './goals';

export default function ProductivityGoalsPage() {
  return (
    <>
      <Helmet>
        <title>Goals | Productivity Hub | OmniPA</title>
        <meta
          name="description"
          content="Goals and actions management interface."
        />
      </Helmet>
      {/* Reusing the existing goals page component for consistency */}
      <GoalsPage />
    </>
  );
}