import React, { useState, useEffect, useRef, useMemo, useCallback, Suspense, lazy } from 'react';
import { Helmet } from 'react-helmet';
import { useQueryClient } from '@tanstack/react-query';
import { startOfWeek, addDays, format, addWeeks, subWeeks, isToday } from 'date-fns';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../helpers/schema';
import { useCalendar } from '../helpers/CalendarProvider';
import { useGoogleCalendarSync } from '../helpers/useGoogleCalendarSync';
import { useGoogleCalendarConnection } from '../helpers/useGoogleCalendarConnection';
import { GoogleCalendarAuth } from '../components/GoogleCalendarAuth';
import { CalendarManagement } from '../components/CalendarManagement';
import { WeeklyCalendarView } from '../components/WeeklyCalendarView';
import { TodayCalendarView } from '../components/TodayCalendarView';
import { CalendarEventDialog } from '../components/CalendarEventDialog';
import { CalendarEventFormValues } from '../components/CalendarEventForm';
import { Button } from '../components/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs';
import { Skeleton } from '../components/Skeleton';
import { Plus, RefreshCw, List, LayoutGrid, ChevronLeft, ChevronRight, Info, ChevronDown, ChevronUp, Sparkles, Clock, Brain, Users } from 'lucide-react';
import styles from './calendar.module.css';

// Memoized components for better performance
const MemoizedGoogleCalendarAuth = React.memo(GoogleCalendarAuth);
const MemoizedWeeklyCalendarView = React.memo(WeeklyCalendarView);
const MemoizedTodayCalendarView = React.memo(TodayCalendarView);
const MemoizedCalendarManagement = React.memo(CalendarManagement);
const MemoizedCalendarEventDialog = React.memo(CalendarEventDialog);

// Loading skeleton component
const CalendarSkeleton = React.memo(() => (
  <>
    <Helmet>
      <title>Calendar | OmniPA</title>
      <meta name="description" content="Manage your calendar, events, and schedule." />
    </Helmet>
    <div className={styles.pageContainer}>
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSkeleton}>
          <div className={styles.headerSkeleton}></div>
          <div className={styles.contentSkeleton}></div>
        </div>
      </div>
    </div>
  </>
));

function CalendarPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<'list' | 'week'>('week');
  const [viewMode, setViewMode] = useState<'today' | 'week'>('week');

  // Use centralized calendar state
  const {
    currentDate,
    setDate,
    goToToday,
    goToNextWeek,
    goToPreviousWeek,
    weekEvents,
    todayEvents
  } = useCalendar();

  const [isDialogOpen, setDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Selectable<CalendarEvents> | null>(null);
  const [showFeatureHighlights, setShowFeatureHighlights] = useState(false);

  const { handleSync, syncMutation, isConnected, isCheckingConnection } = useGoogleCalendarSync();
  const { connectMutation } = useGoogleCalendarConnection();
  const queryClient = useQueryClient();

  // Memoized date calculations
  const dateCalculations = useMemo(() => {
    const getCurrentWeekStart = () => startOfWeek(currentDate, { weekStartsOn: 1 });
    const getTodayWeekStart = () => startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekStartDate = getCurrentWeekStart();
    const todayWeekStart = getTodayWeekStart();
    const isCurrentWeekToday = todayWeekStart.getTime() === weekStartDate.getTime();
    
    return {
      weekStartDate,
      todayWeekStart,
      isCurrentWeekToday,
      getCurrentWeekStart,
      getTodayWeekStart
    };
  }, [currentDate]);

  // Memoized week events data
  const weekEventsData = useMemo(() => weekEvents.data || [], [weekEvents.data]);

  // Optimized scroll and animation handlers
  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    const floatingElements = floatingElementsRef.current;
    
    if (!floatingElements) return;
    
    // Parallax floating elements
    const floatingChildren = floatingElements.children;
    Array.from(floatingChildren).forEach((child, index) => {
      const element = child as HTMLElement;
      const speed = 0.15 + (index * 0.05);
      const yOffset = scrollY * speed;
      element.style.transform = `translate3d(0, ${yOffset}px, 0)`;
    });
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const page = pageRef.current;
    if (!page) return;
    
    const { clientX, clientY } = e;
    const pageRect = page.getBoundingClientRect();
    
    if (clientY >= pageRect.top && clientY <= pageRect.bottom) {
      const x = ((clientX - pageRect.left) / pageRect.width) * 100;
      const y = ((clientY - pageRect.top) / pageRect.height) * 100;
      
      page.style.setProperty('--mouse-x', `${x}%`);
      page.style.setProperty('--mouse-y', `${y}%`);
    }
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!page || !floatingElements) return;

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
      element.style.setProperty('--animation-delay', `${index * 0.1}s`);
      observer.observe(element);
    });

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
    window.addEventListener('mousemove', handleMouseMove);

    // Cleanup
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [handleScroll, handleMouseMove]);

  // Memoized event handlers
  const handlePrevWeek = useCallback(() => {
    goToPreviousWeek();
    setViewMode('week');
  }, [goToPreviousWeek]);

  const handleNextWeek = useCallback(() => {
    goToNextWeek();
    setViewMode('week');
  }, [goToNextWeek]);

  const handleToday = useCallback(() => {
    goToToday();
    
    // If we're already in today view and today is in current week, stay in week view
    // Otherwise, switch to today view for better UX
    if (viewMode === 'week' && dateCalculations.isCurrentWeekToday) {
      setViewMode('week');
    } else {
      setViewMode('today');
    }
  }, [goToToday, viewMode, dateCalculations.isCurrentWeekToday]);

  const handleSwitchToWeek = useCallback(() => {
    // When switching to week view, ensure we show the week containing the current date
    const today = new Date();
    const todayWeekStart = dateCalculations.getTodayWeekStart();
    
    // If currentDate is not in the current week containing today, adjust it
    if (!dateCalculations.isCurrentWeekToday && viewMode === 'today') {
      setDate(todayWeekStart);
    }
    
    setViewMode('week');
  }, [dateCalculations, viewMode, setDate]);

  const handleConnect = useCallback(() => {
    connectMutation.mutate({});
  }, [connectMutation]);

  const handleOpenCreateDialog = useCallback(() => {
    setSelectedEvent(null);
    setDialogOpen(true);
  }, []);

  const handleOpenEditDialog = useCallback((event: Selectable<CalendarEvents>) => {
    setSelectedEvent(event);
    setDialogOpen(true);
  }, []);

  const handleSubmit = useCallback((values: CalendarEventFormValues) => {
    const form = document.getElementById('event-form-in-management');
    if (form) {
      setDialogOpen(false);
    }
  }, []);

  const toggleFeatureHighlights = useCallback(() => {
    setShowFeatureHighlights(prev => !prev);
  }, []);

  // Memoized date range display
  const dateRangeDisplay = useMemo(() => {
    if (viewMode === 'today') {
      return format(new Date(), 'EEEE, MMMM d, yyyy');
    }
    return `${format(dateCalculations.weekStartDate, 'MMM d')} - ${format(addDays(dateCalculations.weekStartDate, 6), 'MMM d, yyyy')}`;
  }, [viewMode, dateCalculations.weekStartDate]);

  // Show loading state if week events are loading
  if (weekEvents.isLoading && !weekEventsData.length) {
    return <CalendarSkeleton />;
  }

  // Show error state if there's an error
  if (weekEvents.error) {
    return (
      <>
        <Helmet>
          <title>Calendar | OmniPA</title>
          <meta name="description" content="Manage your calendar, events, and schedule." />
        </Helmet>
        <div ref={pageRef} className={styles.pageContainer}>
          <div className={styles.errorContainer}>
            <h2>Error loading calendar</h2>
            <p>{weekEvents.error.message}</p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Calendar | OmniPA</title>
        <meta name="description" content="Manage your calendar, events, and schedule." />
      </Helmet>
      <div ref={pageRef} className={styles.pageContainer}>
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <LayoutGrid />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <List />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}></div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <header className={`${styles.header} ${styles.animateOnScroll}`}>
          <div className={styles.headerLeft}>
            <h1 className={styles.title}>Calendar</h1>
            <div className={styles.navigation}>
              <Button variant="outline" size="sm" onClick={handleToday}>Today</Button>
              <div className={styles.navButtons}>
                <Button variant="ghost" size="icon-sm" onClick={handlePrevWeek} aria-label="Previous week"><ChevronLeft /></Button>
                <Button variant="ghost" size="icon-sm" onClick={handleNextWeek} aria-label="Next week"><ChevronRight /></Button>
              </div>
              <h2 className={styles.dateRange}>
                {dateRangeDisplay}
              </h2>
              {viewMode === 'week' && (
                <div className={styles.breadcrumb}>
                  <span className={`${styles.breadcrumbItem} ${dateCalculations.isCurrentWeekToday ? styles.currentWeek : ''}`}>
                    {dateCalculations.isCurrentWeekToday ? 'This Week' : format(dateCalculations.weekStartDate, 'MMM yyyy')}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className={styles.headerRight}>
            {isConnected ? (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSync} 
                disabled={syncMutation.isPending || isCheckingConnection}
              >
                <RefreshCw size={16} className={syncMutation.isPending ? styles.syncingIcon : ''} />
                {syncMutation.isPending ? 'Syncing...' : 'Sync'}
              </Button>
            ) : (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleConnect}
                disabled={connectMutation.isPending || isCheckingConnection}
              >
                {connectMutation.isPending ? 'Connecting...' : 'Connect Google Calendar'}
              </Button>
            )}
            <Button onClick={handleOpenCreateDialog} size="sm">
              <Plus size={16} /> New Event
            </Button>
          </div>
        </header>

        {/* Feature Highlights Section */}
        <div className={`${styles.featureHighlights} ${styles.animateOnScroll}`}>
          <div className={styles.highlightsHeader} onClick={toggleFeatureHighlights}>
            <div className={styles.highlightsTitle}>
              <Sparkles size={20} />
              <h3>Calendar Enhancement Summary</h3>
              <span className={styles.newBadge}>Updated</span>
            </div>
            <Button variant="ghost" size="icon-sm">
              {showFeatureHighlights ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </Button>
          </div>
          {showFeatureHighlights && (
            <div className={styles.highlightsContent}>
              <div className={styles.enhancementGrid}>
                <div className={styles.enhancementCard}>
                  <div className={styles.enhancementIcon}>
                    <Clock size={20} />
                  </div>
                  <div className={styles.enhancementText}>
                    <h4>Fixed Week View</h4>
                    <p>Proper time slots (6AM-11PM) with accurate timezone handling</p>
                  </div>
                </div>
                <div className={styles.enhancementCard}>
                  <div className={styles.enhancementIcon}>
                    <Brain size={20} />
                  </div>
                  <div className={styles.enhancementText}>
                    <h4>AI Meeting Intelligence</h4>
                    <p>Smart insights, conflict detection, and meeting preparation tips</p>
                  </div>
                </div>
                <div className={styles.enhancementCard}>
                  <div className={styles.enhancementIcon}>
                    <Users size={20} />
                  </div>
                  <div className={styles.enhancementText}>
                    <h4>Meeting Management</h4>
                    <p>Accept, decline, or mark tentative with dashboard integration</p>
                  </div>
                </div>
                <div className={styles.enhancementCard}>
                  <div className={styles.enhancementIcon}>
                    <LayoutGrid size={20} />
                  </div>
                  <div className={styles.enhancementText}>
                    <h4>Enhanced Performance</h4>
                    <p>Optimized caching, centralized data management, and faster loading</p>
                  </div>
                </div>
              </div>
              <div className={styles.additionalFeatures}>
                <div className={styles.featureList}>
                  <div className={styles.featureItem}>
                    <div className={styles.checkIcon}>✓</div>
                    <span>Fixed date calculation bugs and Today button navigation</span>
                  </div>
                  <div className={styles.featureItem}>
                    <div className={styles.checkIcon}>✓</div>
                    <span>Smart scheduling with automatic conflict detection</span>
                  </div>
                  <div className={styles.featureItem}>
                    <div className={styles.checkIcon}>✓</div>
                    <span>Comprehensive error handling and loading states</span>
                  </div>
                  <div className={styles.featureItem}>
                    <div className={styles.checkIcon}>✓</div>
                    <span>Dashboard calendar widget with key meeting highlights</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {!isConnected && !isCheckingConnection && (
          <div className={`${styles.connectionSection} ${styles.animateOnScroll}`}>
            <MemoizedGoogleCalendarAuth />
          </div>
        )}

        {viewMode === 'today' ? (
          <div className={`${styles.todayView} ${styles.animateOnScroll}`}>
            <MemoizedTodayCalendarView 
              onEventClick={handleOpenEditDialog}
              existingEvents={todayEvents.data || []}
            />
            <div className={styles.switchToWeek}>
              <Button variant="outline" onClick={handleSwitchToWeek}>
                <LayoutGrid size={16} /> View Full Week
              </Button>
            </div>
          </div>
        ) : (
          <Tabs value={view} onValueChange={(value) => setView(value as 'list' | 'week')} className={`${styles.tabs} ${styles.animateOnScroll}`}>
            <TabsList className={styles.tabsList}>
              <TabsTrigger value="week"><LayoutGrid size={16} /> Week View</TabsTrigger>
              <TabsTrigger value="list"><List size={16} /> List View</TabsTrigger>
            </TabsList>
            <TabsContent value="week" className={`${styles.tabContent} ${styles.animateOnScroll}`}>
              <MemoizedWeeklyCalendarView
                currentDate={currentDate}
                onEventClick={handleOpenEditDialog}
                existingEvents={weekEventsData}
              />
            </TabsContent>
            <TabsContent value="list" className={`${styles.tabContent} ${styles.animateOnScroll}`}>
              <MemoizedCalendarManagement
                currentDate={currentDate}
                onEditEvent={handleOpenEditDialog}
                existingEvents={weekEventsData}
              />
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* This dialog is controlled by the page and can be triggered from either view */}
      <MemoizedCalendarEventDialog
        open={isDialogOpen}
        onOpenChange={setDialogOpen}
        event={selectedEvent}
        existingEvents={weekEventsData}
        showSmartScheduling={true}
        onSubmit={handleSubmit}
        isSubmitting={false} 
      />
    </>
  );
}

// Lazy load the calendar page
const LazyCalendarPage = lazy(() => Promise.resolve({ default: CalendarPage }));

// Export with Suspense wrapper
export default function Calendar() {
  return (
    <Suspense fallback={<CalendarSkeleton />}>
      <LazyCalendarPage />
    </Suspense>
  );
}