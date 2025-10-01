import React, { useEffect } from 'react';
import { SearchResultCard } from './SearchResultCard';
import { useScrollTo } from '../helpers/useScrollTo';
import styles from './TravelSearchResults.module.css';

interface TravelSearchResultsProps {
  flightResults: any[];
  hotelResults: any[];
  packageResults: any[];
  isLoading: boolean;
  hasError: boolean;
  hasPerformedSearch: boolean;
}

export const TravelSearchResults: React.FC<TravelSearchResultsProps> = ({
  flightResults,
  hotelResults,
  packageResults,
  isLoading,
  hasError,
  hasPerformedSearch,
}) => {
  const scrollTo = useScrollTo();

  const hasResults = flightResults.length > 0 || hotelResults.length > 0 || packageResults.length > 0;
  const totalResults = flightResults.length + hotelResults.length + packageResults.length;

  // Auto-scroll to results when they become available
  useEffect(() => {
    if (hasResults && !isLoading) {
      scrollTo('#travel-search-results', { behavior: 'smooth', block: 'start' });
    }
  }, [hasResults, isLoading, scrollTo]);

  const shouldShowResults = hasPerformedSearch || isLoading || hasResults || hasError;

  if (!shouldShowResults) {
    return null;
  }

  return (
    <div className={styles.resultsSection} id="travel-search-results">
      <div className={styles.header}>
        <h2 className={styles.title}>Search Results</h2>
        {hasResults && !isLoading && (
          <p className={styles.resultCount}>
            {totalResults} result{totalResults !== 1 ? 's' : ''} found
          </p>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className={styles.loadingState}>
          <div className={styles.loadingContent}>
            <div className={styles.loadingSpinner} />
            <h3 className={styles.loadingTitle}>Searching for travel deals...</h3>
            <p className={styles.loadingText}>Please wait while we find the best options for you</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {hasError && !isLoading && (
        <div className={styles.errorState}>
          <div className={styles.errorContent}>
            <h3 className={styles.errorTitle}>Search Error</h3>
            <p className={styles.errorText}>There was an error with your search. Please try again.</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !hasError && !hasResults && hasPerformedSearch && (
        <div className={styles.emptyState}>
          <div className={styles.emptyContent}>
            <h3 className={styles.emptyTitle}>No Results Found</h3>
            <p className={styles.emptyText}>No results found for your search criteria. Try adjusting your dates or destination.</p>
          </div>
        </div>
      )}

      {/* Results Display */}
      {hasResults && !isLoading && (
        <div className={styles.resultsContainer}>
          {flightResults.length > 0 && (
            <div className={styles.categorySection}>
              <h3 className={styles.categoryTitle}>Flights ({flightResults.length})</h3>
              <div className={styles.resultsGrid}>
                {flightResults.map((flight) => (
                  <SearchResultCard key={flight.id} result={flight} type="flight" />
                ))}
              </div>
            </div>
          )}

          {hotelResults.length > 0 && (
            <div className={styles.categorySection}>
              <h3 className={styles.categoryTitle}>Hotels ({hotelResults.length})</h3>
              <div className={styles.resultsGrid}>
                {hotelResults.map((hotel) => (
                  <SearchResultCard key={hotel.id} result={hotel} type="hotel" />
                ))}
              </div>
            </div>
          )}

          {packageResults.length > 0 && (
            <div className={styles.categorySection}>
              <h3 className={styles.categoryTitle}>Packages ({packageResults.length})</h3>
              <div className={styles.resultsGrid}>
                {packageResults.map((pkg) => (
                  <SearchResultCard key={pkg.id} result={pkg} type="package" />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};