import React from 'react';
import {
  Server,
  Database,
  Zap,
  Users,
  Clock,
  ShieldAlert,
  AlertTriangle,
  FileWarning,
  AreaChart,
  LineChart,
  Activity,
} from 'lucide-react';
import { Area, Bar, BarChart, CartesianGrid, XAxis, YAxis, Line } from 'recharts';

import { useAuth } from '../helpers/useAuth';
import {
  useSystemHealth,
  useEngagementAnalytics,
  usePerformanceMetrics,
  useSecurityAlerts,
} from '../helpers/useAdminDashboard';
import { Skeleton } from './Skeleton';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartConfig,
} from './Chart';
import { Badge } from './Badge';
import { StatCard } from './StatCard';
import { AuditDashboard } from './AuditDashboard';

import styles from './AdminDashboard.module.css';

const AdminDashboardSkeleton: React.FC = () => (
  <div className={styles.container}>
    <div className={styles.grid}>
      {[...Array(8)].map((_, i) => (
        <div key={i} className={styles.card}>
          <div className={styles.cardHeader}>
            <Skeleton style={{ height: '1.25rem', width: '150px' }} />
            <Skeleton style={{ height: '1rem', width: '100px' }} />
          </div>
          <div className={styles.cardContent}>
            <Skeleton style={{ height: '120px', width: '100%' }} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const StatusIndicator: React.FC<{ status: 'ok' | 'error' | string }> = ({
  status,
}) => {
  const variant = status === 'ok' ? 'success' : 'destructive';
  return <Badge variant={variant}>{status}</Badge>;
};

const SystemHealthPanel: React.FC<{
  data: ReturnType<typeof useSystemHealth>['data'];
  isFetching: boolean;
}> = ({ data, isFetching }) => {
  if (isFetching && !data) {
    return (
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>System Health</h3>
        </div>
        <div className={styles.cardContent}>
          <Skeleton style={{ height: '150px' }} />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>System Health</h3>
        <p className={styles.cardDescription}>Real-time service status</p>
      </div>
      <div className={styles.cardContent}>
        <ul className={styles.healthList}>
          <li className={styles.healthItem}>
            <div className={styles.healthItemLabel}>
              <Database size={16} />
              <span>Database</span>
            </div>
            <StatusIndicator status={data.database.status} />
          </li>
          <li className={styles.healthItem}>
            <div className={styles.healthItemLabel}>
              <Zap size={16} />
              <span>API</span>
            </div>
            <StatusIndicator status={data.api.status} />
          </li>
          <li className={styles.healthItem}>
            <div className={styles.healthItemLabel}>
              <Server size={16} />
              <span>Server Uptime</span>
            </div>
            <span className={styles.healthValue}>{data.server.uptime}</span>
          </li>
          <li className={styles.healthItem}>
            <div className={styles.healthItemLabel}>
              <Activity size={16} />
              <span>API Response Time</span>
            </div>
            <span className={styles.healthValue}>{data.api.responseTimeMs}ms</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

const EngagementAnalyticsPanel: React.FC<{
  data: ReturnType<typeof useEngagementAnalytics>['data'];
  isFetching: boolean;
}> = ({ data, isFetching }) => {
  if (isFetching && !data) {
    return (
      <div className={`${styles.card} ${styles.largeCard}`}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>User Engagement</h3>
        </div>
        <div className={styles.cardContent}>
          <Skeleton style={{ height: '250px' }} />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const chartData = [
    { period: 'Daily', users: data.activeUsers.daily },
    { period: 'Weekly', users: data.activeUsers.weekly },
    { period: 'Monthly', users: data.activeUsers.monthly },
  ];

  const chartConfig: ChartConfig = {
    users: {
      label: 'Active Users',
      color: 'var(--chart-color-1)',
    },
  };

  return (
    <div className={`${styles.card} ${styles.largeCard}`}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>User Engagement</h3>
        <p className={styles.cardDescription}>Active users and feature adoption</p>
      </div>
      <div className={styles.cardContent}>
        <div className={styles.engagementStats}>
          <StatCard
            icon="users"
            value={data.activeUsers.daily.toString()}
            label="Daily Active Users"
          />
          <StatCard
            icon="clock"
            value={`${data.averageSessionDurationSeconds}s`}
            label="Avg. Session"
          />
          <StatCard
            icon="trending"
            value={`${data.userRetentionRatePercentage}%`}
            label="Retention Rate"
          />
        </div>
        <div className={styles.chartWrapper}>
          <ChartContainer config={chartConfig}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="users" fill="var(--color-users)" radius={4} />
            </BarChart>
          </ChartContainer>
        </div>
      </div>
    </div>
  );
};

const PerformanceMetricsPanel: React.FC<{
  data: ReturnType<typeof usePerformanceMetrics>['data'];
  isFetching: boolean;
}> = ({ data, isFetching }) => {
  if (isFetching && !data) {
    return (
      <div className={`${styles.card} ${styles.largeCard}`}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Performance Metrics</h3>
        </div>
        <div className={styles.cardContent}>
          <Skeleton style={{ height: '250px' }} />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className={`${styles.card} ${styles.largeCard}`}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>Performance Metrics</h3>
        <p className={styles.cardDescription}>API and database performance</p>
      </div>
      <div className={styles.cardContent}>
        <div className={styles.performanceGrid}>
          <div className={styles.performanceItem}>
            <span className={styles.performanceLabel}>API Response</span>
            <span className={styles.performanceValue}>{data.apiResponseTimes.averageMs}ms</span>
          </div>
          <div className={styles.performanceItem}>
            <span className={styles.performanceLabel}>DB Query</span>
            <span className={styles.performanceValue}>{data.databaseQueryPerformance.averageQueryMs}ms</span>
          </div>
          <div className={styles.performanceItem}>
            <span className={styles.performanceLabel}>LCP</span>
            <span className={styles.performanceValue}>{data.userExperienceMetrics.lcp}</span>
          </div>
          <div className={styles.performanceItem}>
            <span className={styles.performanceLabel}>Error Rate</span>
            <span className={styles.performanceValue}>{data.errorRates.total}</span>
          </div>
        </div>
        <p className={styles.notes}>{data.apiResponseTimes.notes}</p>
      </div>
    </div>
  );
};

const SecurityAlertsPanel: React.FC<{
  data: ReturnType<typeof useSecurityAlerts>['data'];
  isFetching: boolean;
}> = ({ data, isFetching }) => {
  if (isFetching && !data) {
    return (
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Security Alerts</h3>
        </div>
        <div className={styles.cardContent}>
          <Skeleton style={{ height: '150px' }} />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const totalAlerts =
    data.failedLoginAttempts.length +
    data.accountLockoutEvents.length +
    data.suspiciousActivityPatterns.reduce((sum, p) => sum + p.count, 0);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>Security Alerts</h3>
        <p className={styles.cardDescription}>Recent security events</p>
      </div>
      <div className={styles.cardContent}>
        <div className={styles.securityTotal}>
          <ShieldAlert size={24} className={styles.securityIcon} />
          <span className={styles.securityTotalValue}>{totalAlerts}</span>
          <span className={styles.securityTotalLabel}>Total Alerts (24h)</span>
        </div>
        <ul className={styles.securityList}>
          <li>
            <FileWarning size={16} />
            <span>{data.failedLoginAttempts.length} Failed Logins</span>
          </li>
          <li>
            <AlertTriangle size={16} />
            <span>{data.accountLockoutEvents.length} Account Lockouts</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC<{ className?: string }> = ({
  className,
}) => {
  const { authState } = useAuth();
  const { data: systemHealthData, isFetching: isHealthFetching } = useSystemHealth();
  const { data: engagementData, isFetching: isEngagementFetching } = useEngagementAnalytics();
  const { data: performanceData, isFetching: isPerformanceFetching } = usePerformanceMetrics();
  const { data: securityData, isFetching: isSecurityFetching } = useSecurityAlerts();

  const isLoading =
    authState.type === 'loading' ||
    (isHealthFetching && !systemHealthData) ||
    (isEngagementFetching && !engagementData) ||
    (isPerformanceFetching && !performanceData) ||
    (isSecurityFetching && !securityData);

  if (authState.type !== 'authenticated' || authState.user.role !== 'admin') {
    return null;
  }

  if (isLoading) {
    return <AdminDashboardSkeleton />;
  }

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>Admin Dashboard</h1>
        <p className={styles.subtitle}>
          Welcome, {authState.user.displayName}. Here's an overview of the system.
        </p>
      </div>
      <div className={styles.grid}>
        <SystemHealthPanel data={systemHealthData} isFetching={isHealthFetching} />
        <SecurityAlertsPanel data={securityData} isFetching={isSecurityFetching} />
        <EngagementAnalyticsPanel data={engagementData} isFetching={isEngagementFetching} />
        <PerformanceMetricsPanel data={performanceData} isFetching={isPerformanceFetching} />
      </div>
    </div>
  );
};