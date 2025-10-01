import React, { useState, useMemo } from "react";
import { Helmet } from "react-helmet";
import {
  Users,
  FileText,
  Percent,
  Download,
  BarChart2,
  PieChart,
  TrendingUp,
} from "lucide-react";
import { Bar, BarChart, Pie, PieChart as RechartsPieChart, Cell, XAxis, YAxis, CartesianGrid } from "recharts";

import { useAuth } from "../helpers/useAuth";
import { useAdminWaitlistData, useExportWaitlist } from "../helpers/useAdminWaitlist";
import { useWaitlistApproval } from "../helpers/useWaitlistApproval";
import { Skeleton } from "../components/Skeleton";
import { StatCard } from "../components/StatCard";
import { Button } from "../components/Button";
import { ConfirmationDialog } from "../components/ConfirmationDialog";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartConfig,
} from "../components/Chart";
import styles from "./admin.waitlist.module.css";

const WaitlistDashboardSkeleton: React.FC = () => (
  <div className={styles.container}>
    <div className={styles.header}>
      <Skeleton style={{ height: "2.5rem", width: "300px" }} />
      <Skeleton style={{ height: "1.25rem", width: "400px" }} />
    </div>
    <div className={styles.statsGrid}>
      {[...Array(3)].map((_, i) => (
        <Skeleton key={i} style={{ height: "100px" }} />
      ))}
    </div>
    <div className={styles.chartsGrid}>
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

const WaitlistPage: React.FC = () => {
  const { authState } = useAuth();
  const [page, setPage] = useState(1);
  const [confirmingWaitlistId, setConfirmingWaitlistId] = useState<number | null>(null);
  const limit = 10;

  const { data, isFetching, error } = useAdminWaitlistData({
    limit,
    offset: (page - 1) * limit,
  });

  const exportMutation = useExportWaitlist();
  const approvalMutation = useWaitlistApproval();

  const handleExport = () => {
    exportMutation.mutate(undefined, {
      onSuccess: (csvData) => {
        const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "waitlist_export.csv");
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      },
    });
  };

  const handleApproval = (waitlistId: number) => {
    setConfirmingWaitlistId(waitlistId);
  };

  const confirmApproval = () => {
    if (confirmingWaitlistId) {
      approvalMutation.mutate(
        { waitlistId: confirmingWaitlistId },
        {
          onSuccess: () => {
            setConfirmingWaitlistId(null);
          },
          onError: () => {
            setConfirmingWaitlistId(null);
          },
        }
      );
    }
  };

  const cancelApproval = () => {
    setConfirmingWaitlistId(null);
  };

  const signupTrendsChartConfig: ChartConfig = useMemo(() => ({
    signups: { label: "Signups", color: "var(--chart-color-1)" },
  }), []);

  const featureDemandChartConfig: ChartConfig = useMemo(() => ({
    count: { label: "Votes", color: "var(--chart-color-2)" },
  }), []);

  const pricingPreferenceChartConfig: ChartConfig = useMemo(() => {
    if (!data?.analytics.pricingPreference) return {};
    const config: ChartConfig = {};
    data.analytics.pricingPreference.forEach((item, index) => {
      config[item.name] = {
        label: item.name,
        color: `var(--chart-color-${(index % 5) + 1})`,
      };
    });
    return config;
  }, [data]);

  if (authState.type === "loading" || (isFetching && !data)) {
    return <WaitlistDashboardSkeleton />;
  }

  if (authState.type !== "authenticated" || authState.user.role !== "admin") {
    return (
      <div className={styles.container}>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <p className={styles.error}>Error loading waitlist data: {error.message}</p>
      </div>
    );
  }

  if (!data) {
    return <div className={styles.container}><p>No data available.</p></div>;
  }

  const { metrics, waitlist, pagination, analytics } = data;

  return (
    <>
      <Helmet>
        <title>Admin: Waitlist Management | Omni</title>
      </Helmet>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Waitlist Management</h1>
            <p className={styles.subtitle}>Monitor signups and analyze survey insights.</p>
          </div>
          <button
            className={styles.exportButton}
            onClick={handleExport}
            disabled={exportMutation.isPending}
          >
            <Download size={16} />
            {exportMutation.isPending ? "Exporting..." : "Export CSV"}
          </button>
        </div>

        <div className={styles.statsGrid}>
          <StatCard
            icon="users"
            value={metrics.totalSignups.toString()}
            label="Total Signups"
          />
          <StatCard
            icon="star"
            value={metrics.surveyCompletionCount.toString()}
            label="Surveys Completed"
          />
          <StatCard
            icon="trending"
            value={`${metrics.surveyCompletionRate.toFixed(1)}%`}
            label="Completion Rate"
          />
        </div>

        <div className={styles.chartsGrid}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}><TrendingUp size={18} /> Signup Trends (Last 30 Days)</h3>
            <div className={styles.chartWrapper}>
              <ChartContainer config={signupTrendsChartConfig}>
                <BarChart data={analytics.signupTrends}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="signups" fill="var(--color-signups)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}><BarChart2 size={18} /> Most Requested Features</h3>
            <div className={styles.chartWrapper}>
              <ChartContainer config={featureDemandChartConfig}>
                <BarChart data={analytics.featureDemand} layout="vertical">
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="feature" type="category" width={120} tick={{ fontSize: 12 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
          <div className={`${styles.card} ${styles.fullWidthCard}`}>
            <h3 className={styles.cardTitle}><PieChart size={18} /> Pricing Preference</h3>
            <div className={styles.chartWrapper}>
              <ChartContainer config={pricingPreferenceChartConfig}>
                <RechartsPieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                  <Pie
                    data={analytics.pricingPreference}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                  >
                    {analytics.pricingPreference.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`var(--chart-color-${(index % 5) + 1})`} />
                    ))}
                  </Pie>
                  <ChartLegend content={<ChartLegendContent />} />
                </RechartsPieChart>
              </ChartContainer>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.tableHeader}>
            <h3 className={styles.cardTitle}>Waitlist Entries</h3>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Signed Up</th>
                  <th>Status</th>
                  <th>Survey</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {waitlist.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.displayName}</td>
                    <td>{entry.email}</td>
                    <td>{entry.requestedAt ? new Date(entry.requestedAt).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${entry.status.toLowerCase() === 'pending' ? styles.statusPending : entry.status.toLowerCase() === 'approved' ? styles.statusApproved : ''}`}>
                        {entry.status}
                      </span>
                    </td>
                    <td>
                      {entry.hasCompletedSurvey ? (
                        <span className={styles.surveyCompleted}>Completed</span>
                      ) : (
                        <span className={styles.surveyPending}>Pending</span>
                      )}
                    </td>
                    <td>
                      {entry.status.toLowerCase() === 'pending' ? (
                        <Button
                          size="sm"
                          onClick={() => handleApproval(entry.id)}
                          disabled={approvalMutation.isPending}
                        >
                          {approvalMutation.isPending && confirmingWaitlistId === entry.id ? 'Approving...' : 'Approve'}
                        </Button>
                      ) : entry.status.toLowerCase() === 'approved' ? (
                        <span className={styles.approvedBadge}>Approved</span>
                      ) : (
                        <span className={styles.statusBadge}>-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.pagination}>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </button>
            <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
            >
              Next
            </button>
          </div>
        </div>

        <ConfirmationDialog
          isOpen={confirmingWaitlistId !== null}
          onOpenChange={(open) => {
            if (!open) {
              setConfirmingWaitlistId(null);
            }
          }}
          title="Approve Waitlist User"
          description={
            <>
              Are you sure you want to approve this user? This will:
              <ul style={{ marginTop: '8px', paddingLeft: '16px' }}>
                <li>Send them an approval email</li>
                <li>Grant them access to the application</li>
                <li>Remove them from the waiting list</li>
              </ul>
            </>
          }
          onConfirm={confirmApproval}
          confirmText="Approve User"
          cancelText="Cancel"
          isConfirming={approvalMutation.isPending}
          variant="primary"
        />
      </div>
    </>
  );
};

export default WaitlistPage;