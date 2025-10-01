import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useGmailConnection, useGmailMessages } from '../helpers/useGmail';
import { GmailConnectionWidget } from '../components/GmailConnectionWidget';
import { EmailListItem } from '../components/EmailListItem';
import { EmailComposeDialog } from '../components/EmailComposeDialog';
import { AIEmailInsights } from '../components/AIEmailInsights';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/Tabs';
import { Skeleton } from '../components/Skeleton';
import { AlertCircle, Inbox, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './productivity.email.module.css';

export default function ProductivityEmailPage() {
  const { isConnected } = useGmailConnection();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('inbox');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  // Determine label IDs based on active filter
  const getLabelIds = (filter: string) => {
    switch (filter) {
      case 'inbox': return ['INBOX'];
      case 'sent': return ['SENT'];
      case 'drafts': return ['DRAFT'];
      case 'important': return ['IMPORTANT'];
      default: return ['INBOX'];
    }
  };

  const { data: emailData, isFetching, error } = useGmailMessages({
    limit: 20,
    query: searchQuery || undefined,
    labelIds: getLabelIds(activeFilter),
  });

  const handleEmailSelect = (emailId: string) => {
    setSelectedEmail(emailId);
    // In a real implementation, this would navigate to a detailed view
    console.log('Selected email:', emailId);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const renderEmailList = () => {
    if (isFetching && !emailData) {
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
        </div>
      );
    }

    if (!emailData || emailData.messages.length === 0) {
      return (
        <div className={styles.emptyState}>
          <Inbox size={48} />
          <h3>{searchQuery ? 'No emails found' : 'Inbox Zero!'}</h3>
          <p>
            {searchQuery 
              ? `No emails match "${searchQuery}". Try a different search term.`
              : 'No new emails to display. Great job staying on top of things!'
            }
          </p>
        </div>
      );
    }

    return (
      <div className={styles.emailList}>
        {emailData.messages.map((message) => (
          <EmailListItem
            key={message.id}
            email={message}
            onSelect={handleEmailSelect}
          />
        ))}
      </div>
    );
  };

  const renderPagination = () => {
    if (!emailData || emailData.messages.length === 0) return null;

    return (
      <div className={styles.pagination}>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
        >
          <ChevronLeft size={16} />
          Previous
        </Button>
        <span className={styles.pageInfo}>
          Page {currentPage}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={!emailData.nextPageToken}
          onClick={() => setCurrentPage(prev => prev + 1)}
        >
          Next
          <ChevronRight size={16} />
        </Button>
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Email | Productivity Hub | OmniPA</title>
        <meta
          name="description"
          content="Gmail management interface with AI insights and integration features."
        />
      </Helmet>
      
      <div className={styles.emailContainer}>
        {/* Header with connection status and compose */}
        <div className={styles.emailHeader}>
          <div className={styles.headerLeft}>
            <h2>Email Management</h2>
            <p className={styles.headerSubtitle}>Manage your Gmail with AI-powered insights</p>
          </div>
          <div className={styles.headerRight}>
            <EmailComposeDialog />
          </div>
        </div>

        {/* Connection Widget */}
        <div className={styles.connectionSection}>
          <GmailConnectionWidget />
        </div>

        {isConnected && (
          <>
            {/* AI Insights */}
            <div className={styles.insightsSection}>
              <AIEmailInsights />
            </div>

            {/* Search and Filters */}
            <div className={styles.controlsSection}>
              <div className={styles.searchSection}>
                <div className={styles.searchInputWrapper}>
                  <Search className={styles.searchIcon} size={16} />
                  <Input
                    type="search"
                    placeholder="Search emails..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className={styles.searchInput}
                  />
                </div>
              </div>

              <Tabs value={activeFilter} onValueChange={setActiveFilter}>
                <TabsList>
                  <TabsTrigger value="inbox">Inbox</TabsTrigger>
                  <TabsTrigger value="sent">Sent</TabsTrigger>
                  <TabsTrigger value="drafts">Drafts</TabsTrigger>
                  <TabsTrigger value="important">Important</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Email List */}
            <div className={styles.emailListSection}>
              {renderEmailList()}
              {renderPagination()}
            </div>
          </>
        )}
      </div>
    </>
  );
}