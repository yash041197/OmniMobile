import React from 'react';
import styles from './TravelSearchDebugBox.module.css';

interface TravelSearchDebugBoxProps {
  flightsMutation: any;
  hotelsMutation: any;
  packagesMutation: any;
  hasPerformedSearch: boolean;
  expandedSection: string | null;
  activeSearch: string;
}

export const TravelSearchDebugBox: React.FC<TravelSearchDebugBoxProps> = ({
  flightsMutation,
  hotelsMutation,
  packagesMutation,
  hasPerformedSearch,
  expandedSection,
  activeSearch,
}) => {
  const flightResults = flightsMutation.results || [];
  const hotelResults = hotelsMutation.results || [];
  const packageResults = packagesMutation.results || [];

  return (
    <div className={styles.debugBox}>
      <h3 className={styles.debugTitle}>🔴 DEBUG INFO</h3>
      <div className={styles.debugGrid}>
        <div className={styles.debugSection}>
          <h4>Flight Search</h4>
          <p>isPending: {flightsMutation.isPending ? 'YES' : 'NO'}</p>
          <p>isError: {flightsMutation.isError ? 'YES' : 'NO'}</p>
          <p>results count: {flightResults.length}</p>
          <p>results data: {JSON.stringify(flightResults.slice(0, 1))}</p>
        </div>
        <div className={styles.debugSection}>
          <h4>Hotel Search</h4>
          <p>isPending: {hotelsMutation.isPending ? 'YES' : 'NO'}</p>
          <p>isError: {hotelsMutation.isError ? 'YES' : 'NO'}</p>
          <p>results count: {hotelResults.length}</p>
          <p>results data: {JSON.stringify(hotelResults.slice(0, 1))}</p>
        </div>
        <div className={styles.debugSection}>
          <h4>Package Search</h4>
          <p>isPending: {packagesMutation.isPending ? 'YES' : 'NO'}</p>
          <p>isError: {packagesMutation.isError ? 'YES' : 'NO'}</p>
          <p>results count: {packageResults.length}</p>
          <p>results data: {JSON.stringify(packageResults.slice(0, 1))}</p>
        </div>
        <div className={styles.debugSection}>
          <h4>Component State</h4>
          <p>hasPerformedSearch: {hasPerformedSearch ? 'YES' : 'NO'}</p>
          <p>expandedSection: {expandedSection || 'NONE'}</p>
          <p>activeSearch: {activeSearch}</p>
        </div>
      </div>
    </div>
  );
};