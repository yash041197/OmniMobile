import React, { useState } from 'react';
import { Button } from './Button';
import { Badge } from './Badge';
import { TravelPackageDetailDialog } from './TravelPackageDetailDialog';
import { Star, ExternalLink, Plane, Clock, MapPin, Building, Users, ChevronRight } from 'lucide-react';
import { travelTypes } from '../helpers/travelTypes';
import styles from './SearchResultCard.module.css';

interface SearchResultCardProps {
  result: travelTypes.FlightResult | travelTypes.HotelResult | travelTypes.PackageResult;
  type: 'flight' | 'hotel' | 'package';
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({ result, type }) => {
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleBookNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(result.bookNowUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCardClick = () => {
    setIsDetailDialogOpen(true);
  };

  // Get reliable fallback images
  const getFallbackImage = () => {
    const imageMap = {
      'flight': 'https://images.unsplash.com/photo-1544735716-f5b237fbe910?w=600&h=300&fit=crop&q=80&fm=jpg',
      'hotel': 'https://images.unsplash.com/photo-1566073771678-085ba2939df4?w=600&h=300&fit=crop&q=80&fm=jpg',
      'package': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=300&fit=crop&q=80&fm=jpg'
    };
    return imageMap[type] || imageMap['hotel'];
  };

  const handleImageError = () => {
    console.log(`Image failed to load for ${type} result, using fallback`);
    setImageError(true);
  };

  // Get unified data structure
  const getCardData = () => {
    if (type === 'flight') {
      const flight = result as travelTypes.FlightResult;
      return {
        title: flight.airline,
        subtitle: `${new Date(flight.departTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} - ${new Date(flight.arriveTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`,
        price: flight.price,
        priceLabel: 'per person',
        heroImage: imageError ? getFallbackImage() : flight.airlineLogoUrl || getFallbackImage(),
        details: [
          { icon: Clock, label: 'Duration', value: flight.duration },
          { icon: MapPin, label: 'Stops', value: flight.stops === 0 ? 'Direct' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}` },
        ],
        badges: []
      };
    }

    if (type === 'hotel') {
      const hotel = result as travelTypes.HotelResult;
      return {
        title: hotel.name,
        subtitle: hotel.location,
        price: hotel.pricePerNight,
        priceLabel: 'per night',
        heroImage: imageError ? getFallbackImage() : hotel.imageUrl || getFallbackImage(),
        details: [
          { icon: Star, label: 'Rating', value: `${hotel.rating}/5` },
          { icon: MapPin, label: 'Location', value: hotel.location },
        ],
        badges: hotel.amenities.slice(0, 3)
      };
    }

    if (type === 'package') {
      const pkg = result as travelTypes.PackageResult;
      return {
        title: pkg.title,
        subtitle: `${pkg.hotelName} • ${pkg.airlineName}`,
        price: pkg.totalPrice,
        priceLabel: 'total package',
        heroImage: imageError ? getFallbackImage() : pkg.hotelImageUrl || getFallbackImage(),
        details: [
          { icon: Building, label: 'Hotel', value: pkg.hotelName },
          { icon: Plane, label: 'Airline', value: pkg.airlineName },
        ],
        badges: pkg.inclusions.slice(0, 3)
      };
    }

    // Fallback
    return {
      title: 'Unknown',
      subtitle: '',
      price: 0,
      priceLabel: '',
      heroImage: getFallbackImage(),
      details: [],
      badges: []
    };
  };

  const cardData = getCardData();

  return (
    <>
      <div className={styles.card} onClick={handleCardClick}>
        <div className={styles.heroSection}>
          <img 
            src={cardData.heroImage}
            alt={cardData.title}
            className={styles.heroImage}
            onError={handleImageError}
            loading="lazy"
          />
          {type === 'package' && (
            <Badge variant="default" className={styles.packageBadge}>
              AI Curated
            </Badge>
          )}
        </div>

        <div className={styles.content}>
          <div className={styles.header}>
            <h3 className={styles.title}>{cardData.title}</h3>
            <div className={styles.subtitle}>{cardData.subtitle}</div>
          </div>

          <div className={styles.priceSection}>
            <span className={styles.price}>£{cardData.price.toLocaleString()}</span>
            <span className={styles.priceLabel}>{cardData.priceLabel}</span>
          </div>

          <div className={styles.details}>
            {cardData.details.map((detail, index) => (
              <div key={index} className={styles.detailItem}>
                <div className={styles.detailIcon}>
                  <detail.icon size={16} />
                </div>
                <div className={styles.detailContent}>
                  <span className={styles.detailLabel}>{detail.label}</span>
                  <span className={styles.detailValue}>{detail.value}</span>
                </div>
              </div>
            ))}
          </div>

          {cardData.badges.length > 0 && (
            <div className={styles.badges}>
              {cardData.badges.map((badge, index) => (
                <Badge key={index} variant="secondary" className={styles.badge}>
                  {badge}
                </Badge>
              ))}
            </div>
          )}

          <div className={styles.actions}>
            <button className={styles.viewDetails} onClick={(e) => { e.stopPropagation(); handleCardClick(); }}>
              <span>View Details</span>
              <ChevronRight size={16} />
            </button>
            <Button onClick={handleBookNow} size="sm">
              <ExternalLink size={14} />
              Book Now
            </Button>
          </div>
        </div>
      </div>

      <TravelPackageDetailDialog
        item={result}
        isOpen={isDetailDialogOpen}
        onClose={() => setIsDetailDialogOpen(false)}
      />
    </>
  );
};