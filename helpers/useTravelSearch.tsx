import { useState, useEffect } from 'react';
import { useSearchFlights, useSearchHotels, useSearchPackages } from './useTravel';
import { toast } from 'sonner';


export type SearchType = 'flights' | 'hotels' | 'packages';

export interface FlightSearchParams {
  from: string;
  to: string;
  departDate: Date;
  returnDate: Date;
  travelers: number;
  tripType: 'one-way' | 'return';
}

export interface HotelSearchParams {
  destination: string;
  checkIn: Date;
  checkOut: Date;
  travelers: number;
}

export interface PackageSearchParams {
  destination: string;
  departDate: Date;
  returnDate: Date;
  travelers: number;
  budget: number;
}

interface UseTravelSearchProps {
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

export const useTravelSearch = ({
  defaultSearchType = 'flights',
  defaultDestination = '',
  prePopulatedData = null,
  onSearchComplete,
}: UseTravelSearchProps) => {
  const [expandedSection, setExpandedSection] = useState<SearchType | null>(defaultSearchType || 'flights');
  const [hasPerformedSearch, setHasPerformedSearch] = useState(false);


  // Search states
  const [flightSearch, setFlightSearch] = useState<FlightSearchParams>({
    from: '',
    to: prePopulatedData?.destination || defaultDestination,
    departDate: prePopulatedData?.targetDate || new Date(),
    returnDate: new Date((prePopulatedData?.targetDate?.getTime() || Date.now()) + 7 * 24 * 60 * 60 * 1000),
    travelers: prePopulatedData?.travelers || 2,
    tripType: 'return',
  });

  const [hotelSearch, setHotelSearch] = useState<HotelSearchParams>({
    destination: prePopulatedData?.destination || defaultDestination,
    checkIn: prePopulatedData?.targetDate || new Date(),
    checkOut: new Date((prePopulatedData?.targetDate?.getTime() || Date.now()) + 3 * 24 * 60 * 60 * 1000),
    travelers: prePopulatedData?.travelers || 2,
  });

  const [packageSearch, setPackageSearch] = useState<PackageSearchParams>({
    destination: prePopulatedData?.destination || defaultDestination,
    departDate: prePopulatedData?.targetDate || new Date(),
    returnDate: new Date((prePopulatedData?.targetDate?.getTime() || Date.now()) + 7 * 24 * 60 * 60 * 1000),
    travelers: prePopulatedData?.travelers || 2,
    budget: prePopulatedData?.budget || 2000,
  });

  const searchFlightsMutation = useSearchFlights();
  const searchHotelsMutation = useSearchHotels();
  const searchPackagesMutation = useSearchPackages();

  const handleFlightSearch = async () => {
    if (!flightSearch.from || !flightSearch.to) {
      toast.error('Please fill in departure and destination airports');
      return;
    }
    
    console.log('🛫 Starting flight search');
    setHasPerformedSearch(true);
    try {
      await searchFlightsMutation.mutateAsync(flightSearch);
      console.log('🛫 Flight search completed successfully');
      onSearchComplete?.();
    } catch (error) {
      console.error('Flight search error:', error);
    }
  };

  const handleHotelSearch = async () => {
    if (!hotelSearch.destination) {
      toast.error('Please enter a destination');
      return;
    }
    
    if (hotelSearch.checkOut <= hotelSearch.checkIn) {
      toast.error('Check-out date must be after check-in date');
      return;
    }
    
    console.log('🏨 Starting hotel search');
    setHasPerformedSearch(true);
    try {
      await searchHotelsMutation.mutateAsync(hotelSearch);
      console.log('🏨 Hotel search completed successfully');
      onSearchComplete?.();
    } catch (error) {
      console.error('Hotel search error:', error);
    }
  };

  const handlePackageSearch = async () => {
    if (!packageSearch.destination) {
      toast.error('Please enter a destination');
      return;
    }
    
    if (packageSearch.returnDate <= packageSearch.departDate) {
      toast.error('Return date must be after departure date');
      return;
    }
    
    console.log('📦 Starting package search');
    setHasPerformedSearch(true);
    try {
      await searchPackagesMutation.mutateAsync(packageSearch);
      console.log('📦 Package search completed successfully');
      onSearchComplete?.();
    } catch (error) {
      console.error('Package search error:', error);
    }
  };

  // Auto-trigger package search when coming from "Find Deals"
  useEffect(() => {
    if (defaultSearchType === 'packages' && prePopulatedData && expandedSection === 'packages') {
      console.log('🎯 Auto-triggering package search from useEffect');
      const timer = setTimeout(() => {
        handlePackageSearch();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [defaultSearchType, prePopulatedData, expandedSection]);



  const toggleSection = (section: SearchType) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return {
    expandedSection,
    setExpandedSection: toggleSection,
    hasPerformedSearch,
    
    // Search states
    flightSearch,
    setFlightSearch,
    hotelSearch,
    setHotelSearch,
    packageSearch,
    setPackageSearch,
    
    // Search mutations
    searchFlightsMutation,
    searchHotelsMutation,
    searchPackagesMutation,
    
    // Search handlers
    handleFlightSearch,
    handleHotelSearch,
    handlePackageSearch,
  };
};