import React from "react";
import { CheckCircle, Clock, XCircle, User } from "lucide-react";
import { Button } from "./Button";
import { useNavigate } from "react-router-dom";
import styles from "./SurveyStatusCard.module.css";

interface SurveyStatusCardProps {
  status: string;
  positionInQueue?: number | null;
  approvedAt?: Date | null;
}

export const SurveyStatusCard: React.FC<SurveyStatusCardProps> = ({
  status,
  positionInQueue,
  approvedAt,
}) => {
  const navigate = useNavigate();

  const getStatusIcon = () => {
    switch (status) {
      case "approved":
        return <CheckCircle className={styles.statusIcon} />;
      case "pending":
        return <Clock className={styles.statusIcon} />;
      case "rejected":
        return <XCircle className={styles.statusIcon} />;
      default:
        return <User className={styles.statusIcon} />;
    }
  };

  const getStatusTitle = () => {
    switch (status) {
      case "approved":
        return "Survey Completed - Approved!";
      case "pending":
        return "Survey Completed - Under Review";
      case "rejected":
        return "Survey Completed - Not Selected";
      default:
        return "Survey Completed";
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case "approved":
        return approvedAt 
          ? `Congratulations! You've been approved for early access. You were approved on ${new Date(approvedAt).toLocaleDateString()}.`
          : "Congratulations! You've been approved for early access to Omni.";
      case "pending":
        return positionInQueue 
          ? `Thank you for completing the survey! You're currently #${positionInQueue} in the queue. We'll notify you when it's your turn.`
          : "Thank you for completing the survey! Your application is under review and we'll notify you with updates.";
      case "rejected":
        return "Thank you for your interest in Omni. Unfortunately, we weren't able to approve your application at this time. You may reapply in the future.";
      default:
        return "Thank you for completing the survey! We'll review your responses and get back to you soon.";
    }
  };

  const getStatusVariant = () => {
    switch (status) {
      case "approved":
        return "success";
      case "pending":
        return "pending";
      case "rejected":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <div className={`${styles.statusCard} ${styles[getStatusVariant()]}`}>
      {getStatusIcon()}
      <h1 className={styles.statusTitle}>{getStatusTitle()}</h1>
      <p className={styles.statusMessage}>{getStatusMessage()}</p>
      
      <div className={styles.actions}>
        <Button 
          onClick={() => navigate("/")}
          variant="outline"
        >
          Back to Home
        </Button>
        {status === "approved" && (
          <Button 
            onClick={() => navigate("/dashboard")}
          >
            Go to Dashboard
          </Button>
        )}
      </div>
    </div>
  );
};