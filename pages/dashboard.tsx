import React, { useEffect, useRef, useMemo, useCallback, Suspense, lazy } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '../helpers/useAuth';
import { useDashboard } from '../helpers/useDashboard';
import { useMoodData } from '../helpers/useMoodTracking';
import {
  CheckCircle2,
  Loader,
  Target,
  Smile,
  AlertTriangle,
} from 'lucide-react';
import { DashboardStatsCard } from '../components/DashboardStatsCard';
import { TodaysGoals } from '../components/TodaysGoals';
import { TodaysActions } from '../components/TodaysActions';
import { InteractiveMoodPicker } from '../components/InteractiveMoodPicker';
import { MoodTrends } from '../components/MoodTrends';
import { AIMoodInsights } from '../components/AIMoodInsights';
import { AIGoalsAnalyzer } from '../components/AIGoalsAnalyzer';
import { CalendarWidget } from '../components/CalendarWidget';
import { AIMeetingInsights } from '../components/AIMeetingInsights';
import { Progress } from '../components/Progress';
import { Skeleton } from '../components/Skeleton';
import { ProductivityHubAnnouncement } from '../components/ProductivityHubAnnouncement';
import styles from './dashboard.module.css';

// Memoized components for better performance
const MemoizedDashboardStatsCard = React.memo(DashboardStatsCard);
const MemoizedTodaysGoals = React.memo(TodaysGoals);
const MemoizedTodaysActions = React.memo(TodaysActions);
const MemoizedInteractiveMoodPicker = React.memo(InteractiveMoodPicker);
const MemoizedMoodTrends = React.memo(MoodTrends);
const MemoizedAIMoodInsights = React.memo(AIMoodInsights);
const MemoizedAIGoalsAnalyzer = React.memo(AIGoalsAnalyzer);
const MemoizedCalendarWidget = React.memo(CalendarWidget);
const MemoizedAIMeetingInsights = React.memo(AIMeetingInsights);
const MemoizedProductivityHubAnnouncement = React.memo(ProductivityHubAnnouncement);

// Loading skeleton component
const DashboardSkeleton = React.memo(() => (
  <>
    <Helmet>
      <title>Dashboard | OmniPA</title>
    </Helmet>
    <div className={styles.dashboardPage}>
      <header className={styles.header}>
        <div className={styles.headerSkeleton}>
          <Skeleton style={{ height: '3rem', width: '350px', borderRadius: 'var(--radius-md)' }} />
          <Skeleton style={{ height: '1.25rem', width: '250px', borderRadius: 'var(--radius-sm)', marginTop: 'var(--spacing-2)' }} />
        </div>
      </header>
      <div className={styles.statsGrid}>
        {[...Array(4)].map((_, i) => (
          <Skeleton
            key={i}
            style={{ height: '100px', borderRadius: 'var(--radius-lg)' }}
          />
        ))}
      </div>
      <div className={styles.moodSection}>
        <Skeleton
          style={{ height: '180px', borderRadius: 'var(--radius-lg)' }}
        />
      </div>
      <div className={styles.moodInsightsSection}>
        <Skeleton
          style={{ height: '300px', borderRadius: 'var(--radius-lg)' }}
        />
        <Skeleton
          style={{ height: '300px', borderRadius: 'var(--radius-lg)' }}
        />
      </div>
      <div className={styles.calendarSection}>
        <Skeleton
          style={{ height: '320px', borderRadius: 'var(--radius-lg)' }}
        />
        <Skeleton
          style={{ height: '320px', borderRadius: 'var(--radius-lg)' }}
        />
      </div>
      <div className={styles.todaysSection}>
        <Skeleton
          style={{ height: '320px', borderRadius: 'var(--radius-lg)' }}
        />
        <Skeleton
          style={{ height: '320px', borderRadius: 'var(--radius-lg)' }}
        />
      </div>
      <Skeleton
        style={{ height: '200px', borderRadius: 'var(--radius-lg)' }}
      />
      <Skeleton
        style={{ height: '250px', borderRadius: 'var(--radius-lg)' }}
      />
    </div>
  </>
));

function DashboardPage() {
  const { authState } = useAuth();
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);

  const {
    data: dashboardData,
    isFetching: isDashboardFetching,
    error: dashboardError,
  } = useDashboard();
  const { data: moodData, isFetching: isMoodFetching } = useMoodData();

  // Memoized computations
  const isFetching = useMemo(() => isDashboardFetching || isMoodFetching, [isDashboardFetching, isMoodFetching]);
  const user = useMemo(() => authState.type === 'authenticated' ? authState.user : null, [authState]);

  // Memoized stats calculations
  const statsData = useMemo(() => {
    if (!dashboardData || !moodData) return null;
    
    return {
      goalsCompleted: dashboardData.goalSummary.completed ?? 0,
      goalsInProgress: dashboardData.goalSummary.inProgress ?? 0,
      totalActiveGoals: (dashboardData.goalSummary.inProgress ?? 0) + (dashboardData.goalSummary.notStarted ?? 0),
      moodStreak: `${moodData.currentStreak ?? 0} Days`,
      overallProgress: dashboardData.productivityStats.overallProgress ?? 0
    };
  }, [dashboardData, moodData]);

  // Optimized scroll and animation handlers
  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    const floatingElements = floatingElementsRef.current;
    
    if (!floatingElements) return;
    
    // Parallax floating elements
    const floatingChildren = floatingElements.children;
    Array.from(floatingChildren).forEach((child, index) => {
      const element = child as HTMLElement;
      const speed = 0.2 + (index * 0.1);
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

  const renderHeader = useCallback(() => {
    if (!user) {
      return (
        <div className={styles.headerSkeleton}>
          <Skeleton style={{ height: '3rem', width: '350px', borderRadius: 'var(--radius-md)' }} />
          <Skeleton style={{ height: '1.25rem', width: '250px', borderRadius: 'var(--radius-sm)', marginTop: 'var(--spacing-2)' }} />
        </div>
      );
    }
    return (
      <div className={styles.headerContent}>
        <h1 className={styles.headerTitle}>
          Welcome back, {user.displayName}!
        </h1>
        <p className={styles.headerSubtitle}>
          Here's your productivity overview for today
        </p>
      </div>
    );
  }, [user]);

  // Early return for loading state
  if (isFetching && !dashboardData) {
    return <DashboardSkeleton />;
  }

  if (dashboardError) {
    return (
      <>
        <Helmet>
          <title>Error | Dashboard | OmniPA</title>
        </Helmet>
        <div className={`${styles.dashboardPage} ${styles.errorContainer}`}>
          <AlertTriangle size={48} className={styles.errorIcon} />
          <h2 className={styles.errorTitle}>Could not load dashboard</h2>
          <p className={styles.errorMessage}>
            {dashboardError instanceof Error
              ? dashboardError.message
              : 'An unknown error occurred.'}
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Dashboard | OmniPA</title>
        <meta
          name="description"
          content="Your personal dashboard for tracking goals, mood, and productivity."
        />
      </Helmet>

      <div ref={pageRef} className={styles.dashboardPage}>
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <Target />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Smile />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}></div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <header className={`${styles.header} ${styles.animateOnScroll}`}>{renderHeader()}</header>

        <div className={`${styles.announcementSection} ${styles.animateOnScroll}`}>
          <MemoizedProductivityHubAnnouncement />
        </div>

        {statsData && (
          <div className={`${styles.statsGrid} ${styles.animateOnScroll}`}>
            <MemoizedDashboardStatsCard
              icon={<CheckCircle2 />}
              title="Goals Completed"
              value={statsData.goalsCompleted}
              variant="success"
              navigateTo="/goals"
            />
            <MemoizedDashboardStatsCard
              icon={<Loader />}
              title="Goals In Progress"
              value={statsData.goalsInProgress}
              variant="primary"
              navigateTo="/goals"
            />
            <MemoizedDashboardStatsCard
              icon={<Target />}
              title="Total Active Goals"
              value={statsData.totalActiveGoals}
              variant="warning"
              navigateTo="/goals"
            />
            <MemoizedDashboardStatsCard
              icon={<Smile />}
              title="Mood Streak"
              value={statsData.moodStreak}
              variant="purple"
            />
          </div>
        )}

        <div className={`${styles.moodSection} ${styles.animateOnScroll}`}>
          <MemoizedInteractiveMoodPicker />
        </div>

        <div className={`${styles.moodInsightsSection} ${styles.animateOnScroll}`}>
          <MemoizedMoodTrends />
          <MemoizedAIMoodInsights />
        </div>

        <div className={`${styles.calendarSection} ${styles.animateOnScroll}`}>
          <MemoizedCalendarWidget />
          <MemoizedAIMeetingInsights />
        </div>

        <div className={`${styles.todaysSection} ${styles.animateOnScroll}`}>
          <MemoizedTodaysGoals />
          <MemoizedTodaysActions />
        </div>

        {statsData && (
          <div className={`${styles.productivityCard} ${styles.animateOnScroll}`}>
            <h3 className={styles.cardTitle}>Overall Productivity</h3>
            <p className={styles.progressLabel}>
              {Math.round(statsData.overallProgress)}%
            </p>
            <Progress value={statsData.overallProgress} />
            <p className={styles.progressSubtext}>
              Based on your goal completion rate. Keep it up!
            </p>
          </div>
        )}

        <div className={styles.animateOnScroll}>
          <MemoizedAIGoalsAnalyzer />
        </div>
      </div>
    </>
  );
}

// Lazy load the dashboard page
const LazyDashboardPage = lazy(() => Promise.resolve({ default: DashboardPage }));

// Export with Suspense wrapper
export default function Dashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <LazyDashboardPage />
    </Suspense>
  );
}