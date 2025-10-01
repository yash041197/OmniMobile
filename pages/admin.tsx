import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import {
  Users,
  ShieldCheck,
  BarChart3,
  Server,
  ListChecks,
  Settings,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  UserPlus,
  UserX,
  Lock,
  Unlock,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from "recharts";
import { format, subDays } from "date-fns";

import { useAuth } from "../helpers/useAuth";
import { useAdminStats, useAdminUsers, useUpdateUserRole, useUpdateUserStatus } from "../helpers/useAdminUsers";
import { useSystemHealth, useSecurityAlerts } from "../helpers/useAdminDashboard";
import { StatCard } from "../components/StatCard";
import { Skeleton } from "../components/Skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartConfig,
} from "../components/Chart";
import styles from "./admin.module.css";

const AdminDashboardSkeleton: React.FC = () => (
  <div className={styles.container}>
    <div className={styles.header}>
      <Skeleton style={{ height: "2.5rem", width: "300px" }} />
      <Skeleton style={{ height: "1.25rem", width: "400px" }} />
    </div>
    <div className={styles.statsGrid}>
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} style={{ height: "100px" }} />
      ))}
    </div>
    <div className={styles.mainGrid}>
      <div className={styles.card}>
        <Skeleton style={{ height: "2rem", width: "200px", marginBottom: "1rem" }} />
        <Skeleton style={{ height: "250px" }} />
      </div>
      <div className={styles.card}>
        <Skeleton style={{ height: "2rem", width: "200px", marginBottom: "1rem" }} />
        <Skeleton style={{ height: "250px" }} />
      </div>
    </div>
    <div className={styles.card}>
      <div className={styles.tableHeader}>
        <Skeleton style={{ height: "2rem", width: "200px" }} />
        <Skeleton style={{ height: "2.5rem", width: "120px" }} />
      </div>
      <Skeleton style={{ height: "300px" }} />
    </div>
  </div>
);

const UserGrowthChart: React.FC<{ data: { date: string; count: number }[] }> = ({ data }) => {
  const chartData = useMemo(() => {
    const dateMap = new Map<string, number>();
    data.forEach(item => {
      dateMap.set(format(new Date(item.date), "MMM d"), item.count);
    });

    const result = [];
    for (let i = 29; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const formattedDate = format(date, "MMM d");
      result.push({
        date: formattedDate,
        count: dateMap.get(formattedDate) || 0,
      });
    }
    return result;
  }, [data]);

  const chartConfig: ChartConfig = {
    count: { label: "New Users", color: "var(--chart-color-1)" },
  };

  return (
    <div className={styles.chartWrapper}>
      <ChartContainer config={chartConfig}>
        <LineChart data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line type="monotone" dataKey="count" stroke="var(--color-count)" strokeWidth={2} dot={false} />
        </LineChart>
      </ChartContainer>
    </div>
  );
};

const UserManagementTable: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, isFetching } = useAdminUsers({ page, pageSize: 10, search });
  const updateUserRole = useUpdateUserRole();
  const updateUserStatus = useUpdateUserStatus();

  const handleRoleChange = (userId: number, newRole: 'admin' | 'user') => {
    updateUserRole.mutate({ userId, newRole });
  };

  const handleStatusChange = (userId: number, status: 'active' | 'inactive' | 'locked') => {
    updateUserStatus.mutate({ userId, status });
  };

  return (
    <div className={styles.card}>
      <div className={styles.tableHeader}>
        <h3 className={styles.cardTitle}>User Management</h3>
        <input
          type="text"
          placeholder="Search users..."
          className={styles.searchInput}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isFetching && !data && [...Array(5)].map((_, i) => (
              <tr key={i}>
                <td><Skeleton style={{ height: '24px', width: '150px' }} /></td>
                <td><Skeleton style={{ height: '24px', width: '80px' }} /></td>
                <td><Skeleton style={{ height: '24px', width: '80px' }} /></td>
                <td><Skeleton style={{ height: '24px', width: '100px' }} /></td>
                <td><Skeleton style={{ height: '24px', width: '40px' }} /></td>
              </tr>
            ))}
            {data?.users.map(user => (
              <tr key={user.id}>
                <td>
                  <div className={styles.userCell}>
                    <img src={user.avatarUrl || `https://avatar.vercel.sh/${user.email}.svg`} alt={user.displayName} className={styles.avatar} />
                    <div>
                      <div className={styles.userName}>{user.displayName}</div>
                      <div className={styles.userEmail}>{user.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value as 'admin' | 'user')}
                    className={styles.roleSelect}
                    disabled={updateUserRole.isPending}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>
                                    <span className={`${styles.statusBadge} ${
                    user.status === 'active' ? styles.statusActive :
                    user.status === 'inactive' ? styles.statusInactive :
                    user.status === 'locked' ? styles.statusLocked : ''
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                <td>
                  <div className={styles.dropdown}>
                    <button className={styles.actionButton}><MoreHorizontal size={16} /></button>
                    <div className={styles.dropdownContent}>
                      {user.status !== 'active' && <button onClick={() => handleStatusChange(user.id, 'active')}><Unlock size={14} /> Activate</button>}
                      {user.status !== 'inactive' && <button onClick={() => handleStatusChange(user.id, 'inactive')}><UserX size={14} /> Deactivate</button>}
                      {user.status !== 'locked' && <button onClick={() => handleStatusChange(user.id, 'locked')}><Lock size={14} /> Lock Account</button>}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && (
        <div className={styles.pagination}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</button>
          <span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
          <button onClick={() => setPage(p => Math.min(data.pagination.totalPages, p + 1))} disabled={page === data.pagination.totalPages}>Next</button>
        </div>
      )}
    </div>
  );
};

const AdminPage: React.FC = () => {
  const { authState } = useAuth();
  const { data: stats, isFetching: isStatsFetching } = useAdminStats();
  const { data: health, isFetching: isHealthFetching } = useSystemHealth();
  const { data: alerts, isFetching: isAlertsFetching } = useSecurityAlerts();

  const isLoading =
    authState.type === 'loading' ||
    (isStatsFetching && !stats) ||
    (isHealthFetching && !health) ||
    (isAlertsFetching && !alerts);

  if (authState.type !== "authenticated" || authState.user.role !== "admin") {
    return (
      <div className={styles.container}>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  if (isLoading) {
    return <AdminDashboardSkeleton />;
  }

  return (
    <>
      <Helmet>
        <title>Admin Dashboard | Omni</title>
      </Helmet>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Admin Dashboard</h1>
            <p className={styles.subtitle}>
              Welcome, {authState.user.displayName}. Here's a high-level overview.
            </p>
          </div>
          <div className={styles.quickNav}>
            <Link to="/admin/waitlist" className={styles.navLink}><ListChecks size={16} /> Waitlist</Link>
            <Link to="/settings/admin" className={styles.navLink}><Settings size={16} /> Settings</Link>
          </div>
        </div>

        <div className={styles.statsGrid}>
          <StatCard icon="users" value={stats?.totalUsers.toString() ?? '...'} label="Total Users" />
          <StatCard icon="star" value={stats?.usersByStatus.active.toString() ?? '...'} label="Active Users" />
          <StatCard icon="trending" value={stats?.recentRegistrations.toString() ?? '...'} label="New Users (7d)" />
          <StatCard icon="zap" value={alerts ? (alerts.failedLoginAttempts.length + alerts.accountLockoutEvents.length).toString() : '...'} label="Alerts (24h)" />
        </div>

        <div className={styles.mainGrid}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>User Growth (30d)</h3>
            {stats?.userGrowth && <UserGrowthChart data={stats.userGrowth} />}
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>System Status</h3>
            <ul className={styles.statusList}>
              <li>
                <span><Server size={16} /> API Status</span>
                <span className={`${styles.statusIndicator} ${health?.api.status === 'ok' ? styles.statusOk : styles.statusError}`}>{health?.api.status}</span>
              </li>
              <li>
                <span><Server size={16} /> Database Status</span>
                <span className={`${styles.statusIndicator} ${health?.database.status === 'ok' ? styles.statusOk : styles.statusError}`}>{health?.database.status}</span>
              </li>
              <li>
                <span><ShieldCheck size={16} /> Security Alerts</span>
                <span>{alerts ? (alerts.failedLoginAttempts.length + alerts.accountLockoutEvents.length) : '...'}</span>
              </li>
              <li>
                <span>API Response Time</span>
                <span>{health?.api.responseTimeMs}ms</span>
              </li>
            </ul>
          </div>
        </div>

        <UserManagementTable />
      </div>
    </>
  );
};

export default AdminPage;