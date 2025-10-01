import React from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { Calendar } from './Calendar';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';
import { CalendarIcon } from 'lucide-react';
import { PackageSearchParams } from '../helpers/useTravelSearch';
import styles from './TravelSearchForm.module.css';

interface PackageSearchFormProps {
  searchParams: PackageSearchParams;
  onSearchParamsChange: (params: PackageSearchParams) => void;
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

export const PackageSearchForm: React.FC<PackageSearchFormProps> = ({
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
            placeholder="Where do you want to go?"
            value={searchParams.destination}
            onChange={(e) => onSearchParamsChange({ ...searchParams, destination: e.target.value })}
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
          <label>Budget (£)</label>
          <Input
            type="number"
            min="1"
            value={searchParams.budget}
            onChange={(e) => onSearchParamsChange({ ...searchParams, budget: parseInt(e.target.value) || 1000 })}
          />
        </div>
      </div>
      <Button 
        onClick={onSearch} 
        disabled={isLoading}
        className={styles.searchButton}
      >
        {isLoading ? 'Searching...' : 'Search Packages'}
      </Button>
    </div>
  );
};