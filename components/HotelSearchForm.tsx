import React from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { Calendar } from './Calendar';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';
import { CalendarIcon } from 'lucide-react';
import { HotelSearchParams } from '../helpers/useTravelSearch';
import styles from './TravelSearchForm.module.css';

interface HotelSearchFormProps {
  searchParams: HotelSearchParams;
  onSearchParamsChange: (params: HotelSearchParams) => void;
  onSearch: () => void;
  isLoading: boolean;
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const HotelSearchForm: React.FC<HotelSearchFormProps> = ({
  searchParams,
  onSearchParamsChange,
  onSearch,
  isLoading,
}) => {
  return (
    <div className={styles.searchContent}>
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label>Destination</label>
          <Input
            placeholder="City or hotel name"
            value={searchParams.destination}
            onChange={(e) => onSearchParamsChange({ ...searchParams, destination: e.target.value })}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Check-in</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={styles.dateButton}>
                <CalendarIcon size={16} />
                {formatDate(searchParams.checkIn)}
              </Button>
            </PopoverTrigger>
            <PopoverContent removeBackgroundAndPadding>
              <Calendar
                mode="single"
                selected={searchParams.checkIn}
                onSelect={(date) => date && onSearchParamsChange({ ...searchParams, checkIn: date })}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className={styles.formGroup}>
          <label>Check-out</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={styles.dateButton}>
                <CalendarIcon size={16} />
                {formatDate(searchParams.checkOut)}
              </Button>
            </PopoverTrigger>
            <PopoverContent removeBackgroundAndPadding>
              <Calendar
                mode="single"
                selected={searchParams.checkOut}
                onSelect={(date) => date && onSearchParamsChange({ ...searchParams, checkOut: date })}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className={styles.formGroup}>
          <label>Travelers</label>
          <Input
            type="number"
            min="1"
            value={searchParams.travelers}
            onChange={(e) => onSearchParamsChange({ ...searchParams, travelers: parseInt(e.target.value) || 1 })}
          />
        </div>
      </div>
      <Button 
        onClick={onSearch} 
        disabled={isLoading}
        className={styles.searchButton}
      >
        {isLoading ? 'Searching...' : 'Search Hotels'}
      </Button>
    </div>
  );
};