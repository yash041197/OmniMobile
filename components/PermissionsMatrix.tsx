import React from 'react';
import { ShieldAlert, CheckCircle, XCircle, MinusCircle } from 'lucide-react';

import { OutputType as AccessPermissionsOutput } from '../endpoints/admin/access/permissions_GET.schema';
import { OutputType as RateLimitsOutput } from '../endpoints/admin/security/rate_limits_GET.schema';
import { Skeleton } from './Skeleton';
import { Badge } from './Badge';

import styles from './PermissionsMatrix.module.css';

interface PermissionsMatrixProps {
  permissionsData: AccessPermissionsOutput | undefined;
  rateLimitsData: RateLimitsOutput | undefined;
  isLoadingPermissions: boolean;
  isLoadingRateLimits: boolean;
  isPermissionsError: boolean;
  isRateLimitsError: boolean;
  permissionsError: unknown;
  rateLimitsError: unknown;
}

const PermissionsMatrixSkeleton: React.FC = () => (
  <div className={styles.container}>
    <div className={styles.card}>
      <div className={styles.header}>
        <Skeleton style={{ height: '2rem', width: '250px' }} />
        <Skeleton style={{ height: '1.25rem', width: '350px' }} />
      </div>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th><Skeleton style={{ height: '1rem', width: '120px' }} /></th>
              <th><Skeleton style={{ height: '1rem', width: '80px' }} /></th>
              <th><Skeleton style={{ height: '1rem', width: '80px' }} /></th>
            </tr>
          </thead>
          <tbody>
            {[...Array(4)].map((_, i) => (
              <tr key={i}>
                <td><Skeleton style={{ height: '1.25rem', width: '90%' }} /></td>
                <td><Skeleton style={{ height: '1.5rem', width: '1.5rem', borderRadius: '50%' }} /></td>
                <td><Skeleton style={{ height: '1.5rem', width: '1.5rem', borderRadius: '50%' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    <div className={styles.card}>
      <div className={styles.header}>
        <Skeleton style={{ height: '2rem', width: '200px' }} />
      </div>
      <div className={styles.rateLimitList}>
        {[...Array(2)].map((_, i) => (
          <div key={i} className={styles.rateLimitItem}>
            <Skeleton style={{ height: '1.25rem', width: '150px' }} />
            <Skeleton style={{ height: '1rem', width: '200px' }} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PermissionIcon: React.FC<{ level: 'full_access' | 'read_only' | 'no_access' }> = ({ level }) => {
  switch (level) {
    case 'full_access':
      return <CheckCircle size={20} className={styles.iconSuccess} aria-label="Full Access" />;
    case 'read_only':
      return <MinusCircle size={20} className={styles.iconWarning} aria-label="Read Only" />;
    case 'no_access':
      return <XCircle size={20} className={styles.iconDestructive} aria-label="No Access" />;
    default:
      return null;
  }
};

export const PermissionsMatrix: React.FC<PermissionsMatrixProps> = ({
  permissionsData,
  rateLimitsData,
  isLoadingPermissions,
  isLoadingRateLimits,
  isPermissionsError,
  isRateLimitsError,
  permissionsError,
  rateLimitsError
}) => {
  const isLoading = isLoadingPermissions || isLoadingRateLimits;

  if (isLoading && (!permissionsData || !rateLimitsData)) {
    return <PermissionsMatrixSkeleton />;
  }

  if (isPermissionsError || isRateLimitsError) {
    const error = permissionsError || rateLimitsError;
    return (
      <div className={`${styles.card} ${styles.errorState}`}>
        <ShieldAlert className={styles.errorIcon} />
        <h3 className={styles.errorTitle}>Failed to load security configuration</h3>
        <p className={styles.errorMessage}>{error instanceof Error ? error.message : 'An unknown error occurred.'}</p>
      </div>
    );
  }

  const sortedRoles = permissionsData?.roles.sort((a, b) => b.hierarchyLevel - a.hierarchyLevel) || [];

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h2 className={styles.title}>Permissions Matrix</h2>
          <p className={styles.description}>
            Overview of Role-Based Access Control (RBAC) for application features.
          </p>
        </div>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Feature</th>
                {sortedRoles.map(role => <th key={role.name}>{role.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {permissionsData?.featureAccessMatrix.map(feature => (
                <tr key={feature.feature}>
                  <td data-label="Feature">
                    <div className={styles.featureCell}>
                      <span className={styles.featureName}>{feature.feature}</span>
                      <span className={styles.featureDescription}>{feature.description}</span>
                    </div>
                  </td>
                  {sortedRoles.map(role => (
                    <td key={role.name} data-label={role.name} className={styles.permissionCell}>
                      <PermissionIcon level={feature.permissions[role.name]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.header}>
          <h2 className={styles.title}>API Rate Limits</h2>
          <p className={styles.description}>
            Current rate limiting configuration to prevent abuse.
          </p>
        </div>
        <div className={styles.rateLimitList}>
          {rateLimitsData?.rateLimitStatus.configs.map(config => (
            <div key={config.scope} className={styles.rateLimitItem}>
              <div className={styles.rateLimitHeader}>
                <h4 className={styles.rateLimitScope}>{config.scope}</h4>
                <Badge variant="secondary">{config.limit}</Badge>
              </div>
              <p className={styles.rateLimitDescription}>{config.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};