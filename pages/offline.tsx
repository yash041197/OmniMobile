import React from "react";
import { Helmet } from "react-helmet";
import { WifiOff, RefreshCw } from "lucide-react";
import { Button } from "../components/Button";
import { APP_NAME_SHORT } from "../helpers/branding";
import styles from "./offline.module.css";

/**
 * A user-friendly page displayed when the user is offline and attempts to access
 * content that is not available in the cache. It provides helpful information
 * and an action to retry the connection.
 */
export default function OfflinePage() {
  const handleRetry = () => {
    // A simple page reload is a common and effective way to re-check connectivity.
    window.location.reload();
  };

  return (
    <>
      <Helmet>
        <title>Offline | {APP_NAME_SHORT}</title>
        <meta
          name="description"
          content="You are currently offline. Please check your internet connection."
        />
      </Helmet>
      <main className={styles.container}>
        <div className={styles.content}>
          <WifiOff className={styles.icon} aria-hidden="true" />
          <h1 className={styles.title}>You're Currently Offline</h1>
          <p className={styles.message}>
            It seems your internet connection is taking a break. Don't worry,
            you can still access some parts of {APP_NAME_SHORT}.
          </p>

          <div className={styles.infoBox}>
            <h2 className={styles.infoTitle}>While you're offline:</h2>
            <ul className={styles.tipList}>
              <li>
                <strong>Check your connection:</strong> Ensure Wi-Fi or mobile
                data is enabled.
              </li>
              <li>
                <strong>Access cached data:</strong> Your shopping lists and
                recently viewed goals may still be available.
              </li>
              <li>
                <strong>Plan your day:</strong> Take this moment to reflect on
                your priorities.
              </li>
            </ul>
          </div>

          <Button onClick={handleRetry} size="lg" className={styles.retryButton}>
            <RefreshCw size={20} />
            <span>Retry Connection</span>
          </Button>
        </div>
      </main>
    </>
  );
}