import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Lightbulb,
  AlertTriangle,
  CalendarClock,
  ClipboardCheck,
  Sparkles,
  Loader,
} from "lucide-react";
import { getTodayEvents } from "../endpoints/calendar/events/today_GET.schema";
import { useAIMeetingInsights } from "../helpers/useAIMeetingInsights";
import { useAuth } from "../helpers/useAuth";
import { Button } from "./Button";
import { Skeleton } from "./Skeleton";
import { Badge } from "./Badge";
import styles from "./AIMeetingInsights.module.css";

export const AIMeetingInsights = ({ className }: { className?: string }) => {
  const { authState } = useAuth();
  const {
    data: events,
    isLoading: isLoadingEvents,
    isError: isEventsError,
  } = useQuery({
    queryKey: ["todayEvents"],
    queryFn: getTodayEvents,
    enabled: authState.type === "authenticated",
  });

  const {
    mutate: getInsights,
    data: insights,
    isPending: isGettingInsights,
    isError: isInsightsError,
    error: insightsError,
  } = useAIMeetingInsights();

  const handleGetInsights = () => {
    if (events && authState.type === "authenticated") {
      getInsights({
        events: events.map(e => ({...e, startTime: new Date(e.startTime), endTime: new Date(e.endTime)})),
        userContext: {
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      });
    }
  };

  const renderInitialState = () => (
    <div className={styles.initialState}>
      <Sparkles className={styles.icon} size={32} />
      <h4 className={styles.title}>Daily Meeting Briefing</h4>
      <p className={styles.description}>
        Get AI-powered insights on your day's events to stay prepared and
        productive.
      </p>
      <Button onClick={handleGetInsights} disabled={isLoadingEvents || !events || events.length === 0}>
        {isLoadingEvents ? "Loading Events..." : "Get My Briefing"}
      </Button>
      {events && events.length === 0 && !isLoadingEvents && (
        <p className={styles.noEvents}>No events scheduled for today.</p>
      )}
    </div>
  );

  const renderLoadingState = () => (
    <div className={styles.loadingState}>
      <Skeleton style={{ height: "1.5rem", width: "60%", marginBottom: 'var(--spacing-4)' }} />
      <Skeleton style={{ height: "1rem", width: "90%" }} />
      <Skeleton style={{ height: "1rem", width: "80%" }} />
      <Skeleton style={{ height: "1rem", width: "85%", marginTop: 'var(--spacing-2)' }} />
    </div>
  );

  const renderErrorState = () => (
    <div className={styles.errorState}>
      <AlertTriangle className={styles.iconError} size={32} />
      <h4 className={styles.title}>Couldn't Get Insights</h4>
      <p className={styles.description}>
        {isEventsError
          ? "Failed to load today's events."
          : insightsError?.message || "An unexpected error occurred."}
      </p>
      <Button onClick={handleGetInsights} variant="outline">
        Try Again
      </Button>
    </div>
  );

  const renderInsights = () => {
    if (!insights) return null;

    return (
      <div className={styles.insightsContent}>
        <div className={styles.header}>
          <h4 className={styles.title}>Today's Briefing</h4>
          <Button onClick={handleGetInsights} variant="ghost" size="sm" disabled={isGettingInsights}>
            {isGettingInsights ? <Loader size={16} className={styles.loader} /> : 'Refresh'}
          </Button>
        </div>

        {insights.conflictAlerts.length > 0 && (
          <div className={styles.insightSection}>
            <h5 className={styles.sectionTitle}>
              <AlertTriangle size={18} /> Conflict Alerts
              <Badge variant="destructive">{insights.conflictAlerts.length}</Badge>
            </h5>
            {insights.conflictAlerts.map((alert, i) => (
              <div key={i} className={styles.insightItem}>
                <strong>{alert.conflictingEvents.join(" & ")}:</strong> {alert.alert}
                <p className={styles.resolution}><strong>Suggestion:</strong> {alert.resolution}</p>
              </div>
            ))}
          </div>
        )}

        {insights.preparationSuggestions.length > 0 && (
          <div className={styles.insightSection}>
            <h5 className={styles.sectionTitle}>
              <ClipboardCheck size={18} /> Meeting Prep
            </h5>
            {insights.preparationSuggestions.map((prep, i) => (
              <div key={i} className={styles.insightItem}>
                <strong>{prep.eventTitle}</strong>
                <ul>
                  {prep.suggestions.map((s, j) => <li key={j}>{s}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {insights.schedulingSuggestions.length > 0 && (
          <div className={styles.insightSection}>
            <h5 className={styles.sectionTitle}>
              <CalendarClock size={18} /> Scheduling Notes
            </h5>
             <div className={styles.insightItem}>
                <ul>
                    {insights.schedulingSuggestions.map((s, j) => <li key={j}>{s}</li>)}
                </ul>
             </div>
          </div>
        )}
      </div>
    );
  };

  const hasInsights = insights && !isGettingInsights && !isInsightsError;

  return (
    <div className={`${styles.card} ${className || ""}`}>
      {isGettingInsights && renderLoadingState()}
      {(isInsightsError || isEventsError) && !isGettingInsights && renderErrorState()}
      {!isGettingInsights && !isInsightsError && !isEventsError && !hasInsights && renderInitialState()}
      {hasInsights && renderInsights()}
    </div>
  );
};