import { z } from 'zod';
import superjson from 'superjson';

// Re-using enums from the submission form for consistency
const issueTypes = ["bug_report", "feature_request", "general_feedback", "account_issue", "performance_issue", "other"] as const;
const priorities = ["low", "medium", "high", "critical"] as const;
export const feedbackStatuses = ["new", "in_progress", "resolved", "closed"] as const;

export const schema = z.object({
  page: z.number().int().positive().optional().default(1),
  limit: z.number().int().positive().optional().default(10),
  issueType: z.enum(issueTypes).optional(),
  priority: z.enum(priorities).optional(),
  status: z.enum(feedbackStatuses).optional(),
  search: z.string().optional(),
});

export type InputType = z.infer<typeof schema>;

export type FeedbackSubmission = {
  ticketId: string;
  subject: string;
  issueType: string;
  priority: string;
  status: string;
  createdAt: Date;
  user: {
    id: number;
    email: string;
    displayName: string;
    avatarUrl: string | null;
  };
};

export type Pagination = {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  limit: number;
};

export type OutputType = {
  data: FeedbackSubmission[];
  pagination: Pagination;
};

export const getAdminFeedback = async (
  params: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      queryParams.append(key, String(value));
    }
  });

  const result = await fetch(`/_api/admin/feedback?${queryParams.toString()}`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    const errorObject = superjson.parse(await result.text());
    throw new Error((errorObject as any)?.error || "Failed to fetch feedback submissions");
  }
  return superjson.parse<OutputType>(await result.text());
};