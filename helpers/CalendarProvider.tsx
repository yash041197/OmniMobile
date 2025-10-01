import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import { startOfToday, addWeeks, subWeeks } from 'date-fns';
import { useWeekEvents, useTodayEvents } from './useCalendarData';
import { useAuth } from './useAuth';
import { Selectable } from 'kysely';
import { CalendarEvents } from './schema';

export type CalendarView = 'day' | 'week' | 'month' | 'list';

type CalendarContextType = {
  // State
  currentDate: Date;
  view: CalendarView;
  
  // State Updaters
  setView: (view: CalendarView) => void;
  goToToday: () => void;
  goToNextWeek: () => void;
  goToPreviousWeek: () => void;
  setDate: (date: Date) => void;

  // Data from Hooks
  weekEvents: {
    data: Selectable<CalendarEvents>[] | undefined;
    isLoading: boolean;
    isFetching: boolean;
    error: Error | null;
  };
  todayEvents: {
    data: Selectable<CalendarEvents>[] | undefined;
    isLoading: boolean;
    isFetching: boolean;
    error: Error | null;
  };
};

const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

export const CalendarProvider = ({ children }: { children: ReactNode }) => {
  const [currentDate, setCurrentDate] = useState<Date>(startOfToday());
  const [view, setView] = useState<CalendarView>('week');

  // --- Authentication State ---
  const { authState } = useAuth();
  const isAuthenticated = authState.type === "authenticated";

  // --- Data Fetching ---
  const { 
    data: weekData, 
    isLoading: isWeekLoading, 
    isFetching: isWeekFetching,
    error: weekError 
  } = useWeekEvents(currentDate, { 
    enabled: isAuthenticated && (view === 'week' || view === 'month') 
  });

  const { 
    data: todayData, 
    isLoading: isTodayLoading, 
    isFetching: isTodayFetching,
    error: todayError 
  } = useTodayEvents({ enabled: isAuthenticated });

  // --- State Management Functions ---
  const goToToday = () => setCurrentDate(startOfToday());
  const goToNextWeek = () => setCurrentDate(prev => addWeeks(prev, 1));
  const goToPreviousWeek = () => setCurrentDate(prev => subWeeks(prev, 1));
  const setDate = (date: Date) => setCurrentDate(date);

  const value = useMemo(() => ({
    currentDate,
    view,
    setView,
    goToToday,
    goToNextWeek,
    goToPreviousWeek,
    setDate,
    weekEvents: {
      data: isAuthenticated ? weekData : [],
      isLoading: isAuthenticated ? isWeekLoading : false,
      isFetching: isAuthenticated ? isWeekFetching : false,
      error: isAuthenticated ? weekError : null,
    },
    todayEvents: {
      data: isAuthenticated ? todayData : [],
      isLoading: isAuthenticated ? isTodayLoading : false,
      isFetching: isAuthenticated ? isTodayFetching : false,
      error: isAuthenticated ? todayError : null,
    },
  }), [
    currentDate, 
    view, 
    isAuthenticated,
    weekData, 
    isWeekLoading, 
    isWeekFetching,
    weekError,
    todayData,
    isTodayLoading,
    isTodayFetching,
    todayError
  ]);

  return (
    <CalendarContext.Provider value={value}>
      {children}
    </CalendarContext.Provider>
  );
};

export const useCalendar = (): CalendarContextType => {
  const context = useContext(CalendarContext);
  if (context === undefined) {
    throw new Error('useCalendar must be used within a CalendarProvider');
  }
  return context;
};