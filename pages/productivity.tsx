import React from 'react';
import { Helmet } from 'react-helmet';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs';
import { TodaysGoals } from '../components/TodaysGoals';
import { TodaysActions } from '../components/TodaysActions';
import { CalendarWidget } from '../components/CalendarWidget';
import { useGmailConnection, useGmailSync, useGmailMessages } from '../helpers/useGmail';
import { GmailConnectionWidget } from '../components/GmailConnectionWidget';
import { useFeatureFlags, FEATURE_FLAGS } from '../helpers/useFeatureFlags';
import { Button } from '../components/Button';
import { Skeleton } from '../components/Skeleton';
import { LayoutGrid, Calendar, Target, Mail, AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import CalendarPage from './calendar';
import GoalsPage from './goals';
import styles from './productivity.module.css';

const ALL_TABS = [
  { value: 'overview', label: 'Overview', icon: LayoutGrid, featureFlag: FEATURE_FLAGS.PRODUCTIVITY_HUB_OVERVIEW_TAB },
  { value: 'calendar', label: 'Calendar', icon: Calendar, featureFlag: FEATURE_FLAGS.PRODUCTIVITY_HUB_CALENDAR_TAB },
  { value: 'goals', label: 'Goals', icon: Target, featureFlag: FEATURE_FLAGS.PRODUCTIVITY_HUB_GOALS_TAB },
  { value: 'email', label: 'Email', icon: Mail, featureFlag: FEATURE_FLAGS.PRODUCTIVITY_HUB_EMAIL_TAB },
];

// Inline Overview Component
const ProductivityOverview = () => {
  return (
    <div className={styles.overviewContainer}>
      <div className={styles.column}>
        <TodaysGoals />
        <TodaysActions />
      </div>
      <div className={styles.column}>
        <CalendarWidget />
        <EmailSummaryWidget />
      </div>
    </div>
  );
};

// Inline Email Summary Widget Component
const EmailSummaryWidget = () => {
  const { isConnected, connectionQuery } = useGmailConnection();
  const { data: emailData, isFetching, error } = useGmailMessages({ limit: 5 });

  if (connectionQuery.isFetching) {
    return (
      <div className={styles.emailWidget}>
        <div className={styles.emailHeader}>
          <Mail size={20} />
          <h3>Recent Emails</h3>
        </div>
        <div className={styles.emailContent}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className={styles.emailItemSkeleton}>
              <Skeleton style={{ width: '150px', height: '1rem' }} />
              <Skeleton style={{ width: '200px', height: '0.875rem' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className={styles.emailWidget}>
        <div className={styles.emailHeader}>
          <Mail size={20} />
          <h3>Recent Emails</h3>
        </div>
        <div className={styles.emailEmptyState}>
          <Inbox size={32} />
          <p>Connect Gmail to see recent emails</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.emailWidget}>
        <div className={styles.emailHeader}>
          <Mail size={20} />
          <h3>Recent Emails</h3>
        </div>
        <div className={styles.emailErrorState}>
          <AlertCircle size={32} />
          <p>Could not load emails</p>
        </div>
      </div>
    );
  }

  const emails = emailData?.messages || [];

  return (
    <div className={styles.emailWidget}>
      <div className={styles.emailHeader}>
        <Mail size={20} />
        <h3>Recent Emails</h3>
      </div>
      <div className={styles.emailContent}>
        {emails.length === 0 ? (
          <div className={styles.emailEmptyState}>
            <Inbox size={32} />
            <p>No recent emails</p>
          </div>
        ) : (
          emails.slice(0, 3).map((email) => {
            const sender = email.payload.headers.find(h => h.name === 'From')?.value || 'Unknown';
            const subject = email.payload.headers.find(h => h.name === 'Subject')?.value || 'No Subject';
            return (
              <div key={email.id} className={styles.emailItem}>
                <div className={styles.emailSender}>{sender.split('<')[0].trim()}</div>
                <div className={styles.emailSubject}>{subject}</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// Inline Calendar Component
const ProductivityCalendar = () => {
  return <CalendarPage />;
};

// Inline Goals Component
const ProductivityGoals = () => {
  return <GoalsPage />;
};

// Inline Email Component
const ProductivityEmail = () => {
  const { isConnected, connectionQuery } = useGmailConnection();
  const { handleSync, isSyncing } = useGmailSync();
  const { data: emailData, isFetching, error } = useGmailMessages({ limit: 20 });

  const renderEmailContent = () => {
    if (connectionQuery.isFetching || (isFetching && !emailData)) {
      return (
        <div className={styles.skeletonContainer}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.emailItemSkeleton}>
              <Skeleton style={{ width: '150px', height: '1.25rem' }} />
              <Skeleton style={{ width: '300px', height: '1rem' }} />
              <Skeleton style={{ width: '400px', height: '1rem' }} />
            </div>
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className={styles.errorState}>
          <AlertCircle size={48} />
          <h3>Could not load emails</h3>
          <p>{error instanceof Error ? error.message : 'An unknown error occurred.'}</p>
          <p className={styles.errorHint}>Try refreshing the connection or syncing again.</p>
        </div>
      );
    }

    if (!emailData || emailData.messages.length === 0) {
      return (
        <div className={styles.emptyState}>
          <Inbox size={48} />
          <h3>Inbox Zero!</h3>
          <p>No new emails to display. Great job staying on top of things!</p>
        </div>
      );
    }

    return (
      <div className={styles.emailList}>
        {emailData.messages.map((msg) => {
          const sender = msg.payload.headers.find((h: any) => h.name === 'From')?.value || 'Unknown Sender';
          const subject = msg.payload.headers.find((h: any) => h.name === 'Subject')?.value || 'No Subject';
          const date = new Date(parseInt(msg.internalDate, 10)).toLocaleString();

          return (
            <div key={msg.id} className={styles.emailItem}>
              <div className={styles.sender}>{sender.split('<')[0].trim()}</div>
              <div className={styles.subject}>{subject}</div>
              <div className={styles.snippet}>{msg.snippet}</div>
              <div className={styles.date}>{date}</div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={styles.emailContainer}>
      <div className={styles.emailMainContent}>
        <header className={styles.emailHeader}>
          <h2>Inbox</h2>
          {isConnected && (
            <Button onClick={() => handleSync()} disabled={isSyncing} variant="outline" size="sm">
              <RefreshCw size={16} className={isSyncing ? styles.syncingIcon : ''} />
              {isSyncing ? 'Syncing...' : 'Sync Emails'}
            </Button>
          )}
        </header>

        <div className={styles.emailConnectionSection}>
          <GmailConnectionWidget />
        </div>

        {isConnected ? (
          <div className={styles.emailInboxSection}>
            {renderEmailContent()}
          </div>
        ) : (
          <div className={styles.emailDisconnectedState}>
            <div className={styles.emptyState}>
              <Inbox size={48} />
              <h3>Connect Gmail to Get Started</h3>
              <p>Connect your Gmail account above to view and manage your emails directly from the productivity hub.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function ProductivityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isFeatureEnabled } = useFeatureFlags();
  
  // Filter tabs based on feature flags
  const enabledTabs = ALL_TABS.filter(tab => isFeatureEnabled(tab.featureFlag));
  
  // Default to first enabled tab if current tab is not enabled
  const currentTab = searchParams.get('tab') || 'overview';
  const activeTab = enabledTabs.some(tab => tab.value === currentTab) 
    ? currentTab 
    : enabledTabs[0]?.value || 'overview';

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <>
      <Helmet>
        <title>Productivity Hub | OmniPA</title>
        <meta
          name="description"
          content="Your unified workspace for managing goals, calendar, and email."
        />
      </Helmet>
      <div className={styles.pageContainer}>
        <header className={styles.header}>
          <h1 className={styles.title}>Productivity Hub</h1>
          <p className={styles.subtitle}>
            A unified workspace to manage your day, from goals to inbox.
          </p>
        </header>

        <Tabs value={activeTab} onValueChange={handleTabChange} className={styles.tabsContainer}>
          <TabsList className={styles.tabsList}>
            {enabledTabs.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className={styles.tabTrigger}>
                <Icon size={16} />
                <span>{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {enabledTabs.map(({ value }) => (
            <TabsContent key={value} value={value} className={styles.tabContent}>
              {value === 'overview' && <ProductivityOverview />}
              {value === 'calendar' && <ProductivityCalendar />}
              {value === 'goals' && <ProductivityGoals />}
              {value === 'email' && <ProductivityEmail />}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </>
  );
}