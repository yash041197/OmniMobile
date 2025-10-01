import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { Plus, MapPin, Search, Sparkles, Plane, Calendar, DollarSign } from 'lucide-react';
import { useGetTravelGoals } from '../helpers/useTravel';
import { Button } from '../components/Button';
import { TravelGoalCard } from '../components/TravelGoalCard';
import { CreateTravelGoalDialog } from '../components/CreateTravelGoalDialog';
import { EditTravelGoalDialog } from '../components/EditTravelGoalDialog';
import { TravelSearchSection } from '../components/TravelSearchSection';
import { Skeleton } from '../components/Skeleton';
import type { Selectable } from 'kysely';
import type { TravelGoals } from '../helpers/schema';
import styles from './travel.module.css';

export default function TravelPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);
  const [isCreateGoalOpen, setCreateGoalOpen] = useState(false);
  const [isEditGoalOpen, setEditGoalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Selectable<TravelGoals> | null>(null);
  const [searchDestination, setSearchDestination] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [searchType, setSearchType] = useState<'flights' | 'hotels' | 'packages'>('flights');
  const [searchData, setSearchData] = useState<any>(null);

  const { data: travelGoalsData, isFetching, error } = useGetTravelGoals({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const travelGoals = travelGoalsData?.travelGoals || [];

  useEffect(() => {
    const page = pageRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!page || !floatingElements) return;

    // Ensure container is properly positioned
    page.style.position = 'relative';
    page.style.top = '0';
    page.style.left = '0';

    // Intersection Observer for scroll-triggered animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.animate);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe content elements for staggered animations
    const animatedElements = page.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((el, index) => {
      const element = el as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.15}s`);
      observer.observe(element);
    });

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.2 + (index * 0.1);
        const yOffset = scrollY * speed;
        element.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      });
    };

    // Smooth scroll performance optimization
    let ticking = false;
    const optimizedScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', optimizedScroll, { passive: true });

    // Cursor following effect
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const pageRect = page.getBoundingClientRect();
      
      if (clientY >= pageRect.top && clientY <= pageRect.bottom) {
        const x = ((clientX - pageRect.left) / pageRect.width) * 100;
        const y = ((clientY - pageRect.top) / pageRect.height) * 100;
        
        page.style.setProperty('--mouse-x', `${x}%`);
        page.style.setProperty('--mouse-y', `${y}%`);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Cleanup
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleFindDeals = (goal: Selectable<TravelGoals>) => {
    setSearchDestination(goal.destination);
    setSearchType('packages');
    setSearchData({
      destination: goal.destination,
      budget: Number(goal.budget),
      travelers: goal.travelers,
      targetDate: new Date(goal.targetDate),
    });
    setShowSearch(true);
  };

  const renderTravelGoals = () => {
    if (isFetching) {
      return (
        <div className={styles.goalsGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.skeletonCard}>
              <Skeleton style={{ height: '200px', borderRadius: 'var(--radius-lg)' }} />
            </div>
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className={styles.errorState}>
          <p>Failed to load travel goals: {error.message}</p>
        </div>
      );
    }

    if (travelGoals.length === 0) {
      return (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateIcon}>
            <MapPin size={48} />
          </div>
          <h3 className={styles.emptyStateTitle}>No Travel Goals Yet</h3>
          <p className={styles.emptyStateDescription}>Create your first travel goal to start planning your next adventure.</p>
          <Button onClick={() => setCreateGoalOpen(true)} className={styles.emptyStateButton}>
            <Plus size={16} />
            Create Travel Goal
          </Button>
        </div>
      );
    }

    return (
      <div className={styles.goalsGrid}>
        {travelGoals.map((goal, index) => (
          <div
            key={goal.id}
            className={styles.goalCardWrapper}
            style={{ '--card-delay': `${index * 0.1}s` } as React.CSSProperties}
          >
            <TravelGoalCard
              goal={goal}
              onEdit={() => {
                setSelectedGoal(goal);
                setEditGoalOpen(true);
              }}
              onFindDeals={() => handleFindDeals(goal)}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Travel Planning | OmniPA</title>
        <meta name="description" content="Plan your next adventure with AI-powered travel planning." />
      </Helmet>
      
      <div ref={pageRef} className={styles.container}>
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <Plane />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <MapPin />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}>
            <Calendar />
          </div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}>
            <DollarSign />
          </div>
          <div className={`${styles.floatingElement} ${styles.element6}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        {/* Header */}
        <header className={`${styles.header} ${styles.animateOnScroll}`}>
          <div className={styles.headerContent}>
            <div className={styles.headerText}>
              <h1 className={styles.title}>Travel Planning</h1>
              <p className={styles.subtitle}>
                Discover, plan, and book your perfect getaway with AI assistance
              </p>
            </div>
            <div className={styles.headerActions}>
              <Button
                variant="secondary"
                onClick={() => {
                  if (!showSearch) {
                    // When opening search, ensure we have a default search type
                    setSearchType('flights');
                    setSearchDestination('');
                    setSearchData(null);
                  }
                  setShowSearch(!showSearch);
                }}
                className={styles.searchButton}
              >
                <Search size={16} />
                Search Deals
              </Button>
              <Button onClick={() => setCreateGoalOpen(true)} className={styles.createButton}>
                <Plus size={16} />
                Create Goal
              </Button>
            </div>
          </div>
        </header>

        {/* Travel Goals Section */}
        <section className={`${styles.section} ${styles.animateOnScroll}`}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <MapPin size={20} />
              Your Travel Goals
            </h2>
            {travelGoals.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setCreateGoalOpen(true)}>
                <Plus size={14} />
                Add Goal
              </Button>
            )}
          </div>
          <div className={styles.sectionContent}>
            {renderTravelGoals()}
          </div>
        </section>

        {/* Travel Search Section */}
        {(showSearch || searchDestination) && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                <Search size={20} />
                Search Travel Deals
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowSearch(false);
                  setSearchDestination('');
                }}
              >
                Hide Search
              </Button>
            </div>
            <div className={styles.sectionContent}>
              <TravelSearchSection
                defaultSearchType={searchType}
                defaultDestination={searchDestination}
                prePopulatedData={searchData}
                onSearchComplete={() => {
                  // Optional: scroll to results or show success message
                }}
              />
            </div>
          </section>
        )}

        {/* AI Travel Assistant Teaser */}
        <section className={`${styles.aiSection} ${styles.animateOnScroll}`}>
          <div className={styles.aiCard}>
            <div className={styles.aiContent}>
              <div className={styles.aiIconWrapper}>
                <Sparkles size={32} className={styles.aiIcon} />
              </div>
              <div className={styles.aiText}>
                <h3 className={styles.aiTitle}>AI Travel Assistant</h3>
                <p className={styles.aiDescription}>
                  Get personalized travel recommendations, itinerary planning, and booking assistance powered by AI.
                </p>
              </div>
            </div>
            <Button variant="outline" className={styles.aiButton}>
              Chat with AI
            </Button>
          </div>
        </section>
      </div>

      <CreateTravelGoalDialog
        isOpen={isCreateGoalOpen}
        onOpenChange={setCreateGoalOpen}
      />

      {selectedGoal && (
        <EditTravelGoalDialog
          isOpen={isEditGoalOpen}
          onOpenChange={setEditGoalOpen}
          goal={selectedGoal}
        />
      )}
    </>
  );
}