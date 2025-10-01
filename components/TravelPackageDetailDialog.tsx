import React from 'react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './Dialog';
import { Button } from './Button';
import { Badge } from './Badge';
import { travelTypes } from '../helpers/travelTypes';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  Plane,
  Star,
  Users,
} from 'lucide-react';
import styles from './TravelPackageDetailDialog.module.css';

type TravelItem = travelTypes.FlightResult | travelTypes.HotelResult | travelTypes.PackageResult;

interface TravelPackageDetailDialogProps {
  item: TravelItem | null;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

// Type guards
const isFlight = (item: TravelItem): item is travelTypes.FlightResult =>
  'departTime' in item && 'airline' in item;
const isHotel = (item: TravelItem): item is travelTypes.HotelResult =>
  'pricePerNight' in item;
const isPackage = (item: TravelItem): item is travelTypes.PackageResult =>
  'totalPrice' in item;

const DetailItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | React.ReactNode;
}) => (
  <div className={styles.detailItem}>
    <div className={styles.detailIcon}>{icon}</div>
    <div>
      <div className={styles.detailLabel}>{label}</div>
      <div className={styles.detailValue}>{value}</div>
    </div>
  </div>
);

export const TravelPackageDetailDialog = ({
  item,
  isOpen,
  onClose,
  className,
}: TravelPackageDetailDialogProps) => {
  if (!item) return null;

  const renderContent = () => {
    if (isFlight(item)) {
      return (
        <>
          <DialogHeader>
            <div className={styles.headerContent}>
              <img
                src={item.airlineLogoUrl}
                alt={`${item.airline} logo`}
                className={styles.airlineLogo}
              />
              <div>
                <DialogTitle className={styles.title}>
                  Flight with {item.airline}
                </DialogTitle>
                <DialogDescription className={styles.description}>
                  {format(new Date(item.departTime), 'eeee, MMMM do')}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className={styles.flightTimes}>
            <div className={styles.timePoint}>
              <div className={styles.time}>
                {format(new Date(item.departTime), 'HH:mm')}
              </div>
              <div className={styles.airportCode}>LHR</div>
            </div>
            <div className={styles.flightPath}>
              <div className={styles.line} />
              <Plane size={20} className={styles.planeIcon} />
              <div className={styles.line} />
            </div>
            <div className={styles.timePoint}>
              <div className={styles.time}>
                {format(new Date(item.arriveTime), 'HH:mm')}
              </div>
              <div className={styles.airportCode}>JFK</div>
            </div>
          </div>
          <div className={styles.detailsGrid}>
            <DetailItem
              icon={<Clock size={20} />}
              label="Duration"
              value={item.duration}
            />
            <DetailItem
              icon={<ArrowRight size={20} />}
              label="Stops"
              value={item.stops === 0 ? 'Direct' : `${item.stops} stop(s)`}
            />
          </div>
        </>
      );
    }

    if (isHotel(item)) {
      return (
        <>
          <div className={styles.imageContainer}>
            <img
              src={item.imageUrl}
              alt={item.name}
              className={styles.mainImage}
            />
            <div className={styles.imageOverlay} />
          </div>
          <DialogHeader className={styles.headerOverImage}>
            <DialogTitle className={styles.title}>{item.name}</DialogTitle>
            <DialogDescription className={styles.description}>
              <MapPin size={14} /> {item.location}
            </DialogDescription>
          </DialogHeader>
          <div className={styles.detailsGrid}>
            <DetailItem
              icon={<Star size={20} />}
              label="Rating"
              value={
                <div className={styles.rating}>
                  {item.rating.toFixed(1)}
                  <Star size={16} className={styles.starIconFilled} />
                </div>
              }
            />
            <DetailItem
              icon={<BedDouble size={20} />}
              label="Amenities"
              value={`${item.amenities.slice(0, 2).join(', ')}...`}
            />
          </div>
          <div className={styles.amenitiesSection}>
            <h4 className={styles.sectionTitle}>Amenities</h4>
            <ul className={styles.amenitiesList}>
              {item.amenities.map((amenity: string, index: number) => (
                <li key={index}>
                  <Check size={16} className={styles.amenityIcon} />
                  {amenity}
                </li>
              ))}
            </ul>
          </div>
        </>
      );
    }

    if (isPackage(item)) {
      return (
        <>
          <div className={styles.imageContainer}>
            <img
              src={item.hotelImageUrl}
              alt={item.hotelName}
              className={styles.mainImage}
            />
            <div className={styles.imageOverlay} />
          </div>
          <DialogHeader className={styles.headerOverImage}>
            <DialogTitle className={styles.title}>{item.title}</DialogTitle>
            <DialogDescription className={styles.description}>
              Package deal including flights and hotel
            </DialogDescription>
          </DialogHeader>
          <div className={styles.detailsGrid}>
            <DetailItem
              icon={<BedDouble size={20} />}
              label="Hotel"
              value={
                <div className={styles.rating}>
                  {item.hotelName} (
                  {item.hotelRating.toFixed(1)}
                  <Star size={14} className={styles.starIconFilled} />)
                </div>
              }
            />
            <DetailItem
              icon={<Plane size={20} />}
              label="Airline"
              value={item.airlineName}
            />
          </div>
          <div className={styles.amenitiesSection}>
            <h4 className={styles.sectionTitle}>What's Included</h4>
            <ul className={styles.amenitiesList}>
              {item.inclusions.map((inclusion: string, index: number) => (
                <li key={index}>
                  <Check size={16} className={styles.amenityIcon} />
                  {inclusion}
                </li>
              ))}
            </ul>
          </div>
        </>
      );
    }

    return null;
  };

  const getPrice = () => {
    if (isFlight(item)) return { value: item.price, period: 'per person' };
    if (isHotel(item))
      return { value: item.pricePerNight, period: 'per night' };
    if (isPackage(item))
      return { value: item.totalPrice, period: 'total price' };
    return { value: 0, period: '' };
  };

  const { value: priceValue, period: pricePeriod } = getPrice();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`${styles.dialogContent} ${className || ''}`}
      >
        <div className={styles.scrollableContent}>
          {renderContent()}
        </div>
        <div className={styles.footer}>
          <div className={styles.priceSection}>
            <span className={styles.price}>£{priceValue.toFixed(2)}</span>
            <span className={styles.pricePeriod}>{pricePeriod}</span>
          </div>
          <Button
            asChild
            size="lg"
            className={styles.bookButton}
          >
            <a href={item.bookNowUrl} target="_blank" rel="noopener noreferrer">
              Book Now
              <ExternalLink size={20} />
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};