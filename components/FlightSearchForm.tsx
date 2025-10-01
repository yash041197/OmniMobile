import React from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { AirportAutocomplete } from './AirportAutocomplete';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './Select';
import { Calendar } from './Calendar';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';
import { CalendarIcon } from 'lucide-react';
import { FlightSearchParams } from '../helpers/useTravelSearch';
import styles from './TravelSearchForm.module.css';

interface FlightSearchFormProps {
  searchParams: FlightSearchParams;
  onSearchParamsChange: (params: FlightSearchParams) => void;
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

export const FlightSearchForm: React.FC<FlightSearchFormProps> = ({
  searchParams,
  onSearchParamsChange,
  onSearch,
  isLoading,
}) => {
  return (
    <div className={styles.searchContent}>
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label>From</label>
          <AirportAutocomplete
            placeholder="Departure airport"
            value={searchParams.from}
            onChange={(value) => onSearchParamsChange({ ...searchParams, from: value })}
          />
        </div>
        <div className={styles.formGroup}>
          <label>To</label>
          <AirportAutocomplete
            placeholder="Destination airport"
            value={searchParams.to}
            onChange={(value) => onSearchParamsChange({ ...searchParams, to: value })}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Departure</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={styles.dateButton}>
                <CalendarIcon size={16} />
                {formatDate(searchParams.departDate)}
              </Button>
            </PopoverTrigger>
            <PopoverContent removeBackgroundAndPadding>
              <Calendar
                mode="single"
                selected={searchParams.departDate}
                onSelect={(date) => date && onSearchParamsChange({ ...searchParams, departDate: date })}
              />
            </PopoverContent>
          </Popover>
        </div>
        {searchParams.tripType === 'return' && (
          <div className={styles.formGroup}>
            <label>Return</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={styles.dateButton}>
                  <CalendarIcon size={16} />
                  {formatDate(searchParams.returnDate)}
                </Button>
              </PopoverTrigger>
              <PopoverContent removeBackgroundAndPadding>
                <Calendar
                  mode="single"
                  selected={searchParams.returnDate}
                  onSelect={(date) => date && onSearchParamsChange({ ...searchParams, returnDate: date })}
                />
              </PopoverContent>
            </Popover>
          </div>
        )}
        <div className={styles.formGroup}>
          <label>Travelers</label>
          <Input
            type="number"
            min="1"
            value={searchParams.travelers}
            onChange={(e) => onSearchParamsChange({ ...searchParams, travelers: parseInt(e.target.value) || 1 })}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Trip Type</label>
          <Select
            value={searchParams.tripType}
            onValueChange={(value) => onSearchParamsChange({ ...searchParams, tripType: value as 'one-way' | 'return' })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="one-way">One Way</SelectItem>
              <SelectItem value="return">Return</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button 
        onClick={onSearch} 
        disabled={isLoading}
        className={styles.searchButton}
      >
        {isLoading ? 'Searching...' : 'Search Flights'}
      </Button>
    </div>
  );
};