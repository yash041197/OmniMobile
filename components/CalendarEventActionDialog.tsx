import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "./Dialog";
import { Button } from "./Button";
import { Skeleton } from "./Skeleton";
import { Badge } from "./Badge";
import { Calendar, Clock, MapPin, User } from "lucide-react";
import { format, differenceInMinutes, parseISO } from "date-fns";
import { Selectable } from "kysely";
import { CalendarEvents } from "../helpers/schema";
import { useRespondToEvent } from "../helpers/useCalendarEvents";
import { toast } from "sonner";
import styles from "./CalendarEventActionDialog.module.css";

interface CalendarEventActionDialogProps {
  event: Selectable<CalendarEvents> | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSuccess?: () => void;
}

const formatEventTimeRange = (start: Date, end: Date): string => {
  const startTime = format(start, "h:mm a");
  const endTime = format(end, "h:mm a");
  const date = format(start, "EEEE, MMMM d, yyyy");
  return `${date} from ${startTime} to ${endTime}`;
};

const getEventDuration = (start: Date, end: Date): string => {
  const minutes = differenceInMinutes(end, start);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
};

export const CalendarEventActionDialog: React.FC<CalendarEventActionDialogProps> = ({
  event,
  isOpen,
  onOpenChange,
  onSuccess,
}) => {
  const respondToEventMutation = useRespondToEvent();
  const [isRecurring, setIsRecurring] = useState(false); // Placeholder for future recurring event logic

  const handleResponse = (response: "accepted" | "declined" | "tentative") => {
    if (!event) return;

    respondToEventMutation.mutate(
      { eventId: event.id, response },
      {
        onSuccess: () => {
          toast.success(`Event invitation ${response}.`);
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (error) => {
          toast.error(
            `Failed to respond: ${error instanceof Error ? error.message : "Unknown error"}`
          );
        },
      }
    );
  };

  const {
    startTime,
    endTime,
    timeRangeString,
    durationString,
    organizerEmail,
  } = useMemo(() => {
    if (!event) return {};
    const start = parseISO(event.startTime as unknown as string);
    const end = parseISO(event.endTime as unknown as string);
    const attendees = Array.isArray(event.attendees) ? event.attendees : [];
    const organizer = attendees.find((a: any) => a.organizer) as { email?: string } | undefined;

    return {
      startTime: start,
      endTime: end,
      timeRangeString: formatEventTimeRange(start, end),
      durationString: getEventDuration(start, end),
      organizerEmail: organizer?.email || "No organizer specified",
    };
  }, [event]);

  const isLoading = respondToEventMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className={styles.dialogContent}>
        <DialogHeader>
          <DialogTitle>{event?.title || <Skeleton className={styles.titleSkeleton} />}</DialogTitle>
          <DialogDescription>
            Respond to this event invitation.
          </DialogDescription>
        </DialogHeader>

        <div className={styles.detailsContainer}>
          <div className={styles.detailItem}>
            <Calendar className={styles.icon} />
            <span>{timeRangeString || <Skeleton className={styles.textSkeleton} />}</span>
          </div>
          <div className={styles.detailItem}>
            <Clock className={styles.icon} />
            <span>{durationString || <Skeleton className={styles.textSkeletonShort} />}</span>
          </div>
          {event?.location && (
            <div className={styles.detailItem}>
              <MapPin className={styles.icon} />
              <span>{event.location}</span>
            </div>
          )}
          <div className={styles.detailItem}>
            <User className={styles.icon} />
            <span>{organizerEmail || <Skeleton className={styles.textSkeleton} />}</span>
          </div>
        </div>

        {isRecurring && (
          <div className={styles.recurringInfo}>
            <p>This is a recurring event. Your response will apply to all future instances.</p>
          </div>
        )}

        <DialogFooter className={styles.dialogFooter}>
          <DialogClose asChild>
            <Button variant="ghost" disabled={isLoading}>Cancel</Button>
          </DialogClose>
          <Button variant="destructive" onClick={() => handleResponse("declined")} disabled={isLoading}>
            Decline
          </Button>
          <Button variant="outline" onClick={() => handleResponse("tentative")} disabled={isLoading}>
            Tentative
          </Button>
          <Button onClick={() => handleResponse("accepted")} disabled={isLoading}>
            Accept
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};