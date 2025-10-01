import React from 'react';
import { Plane, Hotel, Package, ChevronDown, ChevronUp } from 'lucide-react';
import { useTravelSearch, SearchType } from '../helpers/useTravelSearch';
import { FlightSearchForm } from './FlightSearchForm';
import { HotelSearchForm } from './HotelSearchForm';
import { PackageSearchForm } from './PackageSearchForm';
import { TravelSearchResults } from './TravelSearchResults';

import styles from './TravelSearchSection.module.css';

interface TravelSearchSectionProps {
  defaultSearchType?: SearchType;
  defaultDestination?: string;
  prePopulatedData?: {
    destination?: string;
    budget?: number;
    travelers?: number;
    targetDate?: Date;
  } | null;
  onSearchComplete?: () => void;
}

export const TravelSearchSection: React.FC<TravelSearchSectionProps> = ({
  defaultSearchType = 'flights',
  defaultDestination = '',
  prePopulatedData = null,
  onSearchComplete,
}) => {
  const {
    expandedSection,
    setExpandedSection,
    hasPerformedSearch,
    flightSearch,
    setFlightSearch,
    hotelSearch,
    setHotelSearch,
    packageSearch,
    setPackageSearch,
    searchFlightsMutation,
    searchHotelsMutation,
    searchPackagesMutation,
    handleFlightSearch,
    handleHotelSearch,
    handlePackageSearch,
  } = useTravelSearch({
    defaultSearchType,
    defaultDestination,
    prePopulatedData,
    onSearchComplete,
  });

  return (
    <div className={styles.container}>
      <div className={styles.searchTabs}>
        {[
          { type: 'flights' as const, icon: Plane, label: 'Flights' },
          { type: 'hotels' as const, icon: Hotel, label: 'Hotels' },
          { type: 'packages' as const, icon: Package, label: 'Packages' },
        ].map(({ type, icon: Icon, label }) => (
          <button
            key={type}
            className={`${styles.searchTab} ${expandedSection === type ? styles.active : ''}`}
            onClick={() => setExpandedSection(type)}
          >
            <Icon size={20} />
            <span>{label}</span>
            {expandedSection === type ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        ))}
      </div>

      {expandedSection === 'flights' && (
        <FlightSearchForm
          searchParams={flightSearch}
          onSearchParamsChange={setFlightSearch}
          onSearch={handleFlightSearch}
          isLoading={searchFlightsMutation.isPending}
        />
      )}
      
      {expandedSection === 'hotels' && (
        <HotelSearchForm
          searchParams={hotelSearch}
          onSearchParamsChange={setHotelSearch}
          onSearch={handleHotelSearch}
          isLoading={searchHotelsMutation.isPending}
        />
      )}
      
      {expandedSection === 'packages' && (
        <PackageSearchForm
          searchParams={packageSearch}
          onSearchParamsChange={setPackageSearch}
          onSearch={handlePackageSearch}
          isLoading={searchPackagesMutation.isPending}
        />
      )}

      <TravelSearchResults
        flightResults={searchFlightsMutation.data || []}
        hotelResults={searchHotelsMutation.data || []}
        packageResults={searchPackagesMutation.data || []}
        isLoading={searchFlightsMutation.isPending || searchHotelsMutation.isPending || searchPackagesMutation.isPending}
        hasError={searchFlightsMutation.isError || searchHotelsMutation.isError || searchPackagesMutation.isError}
        hasPerformedSearch={hasPerformedSearch}
      />
    </div>
  );
};