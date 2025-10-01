import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  version: z.string().min(1, "Version is required.").max(20, "Version string too long"),
  email: z.string().email("Please enter a valid email address.").max(254, "Email address too long"),
  stressfulTasks: z.array(z.string()).min(1, "Please select at least one task.").max(3, "You can select up to 3 tasks."),
  stressfulTasksOther: z.string().max(500, "Response too long").optional(),
  currentHandling: z.array(z.string()).min(1, "Please select at least one option.").max(2, "You can select up to 2 options."),
  timeValue: z.string().min(1, "Please select an option."),
  excitedFeatures: z.array(z.string()).min(1, "Please select at least one feature.").max(3, "You can select up to 3 features."),
  extraTimeUsage: z.string().max(1000, "Response too long").optional(),
  pricingPreference: z.string().min(1, "Please select an option."),
  paymentPreference: z.string().min(1, "Please select an option."),
  wantsEarlyAccess: z.boolean(),
}).refine((data) => {
  // Validate that if "other" is selected in stressfulTasks, stressfulTasksOther must be provided
  if (data.stressfulTasks.includes("other") && (!data.stressfulTasksOther || data.stressfulTasksOther.trim() === "")) {
    return false;
  }
  return true;
}, {
  message: "Please specify what other stressful task you meant.",
  path: ["stressfulTasksOther"],
});

export type SurveyFormValues = z.infer<typeof schema>;
export const surveySchema = schema; // Export alias for backward compatibility

export type InputType = SurveyFormValues;

export type OutputType = {
  success: boolean;
  message: string;
} | {
  error: string;
  versionMismatch?: boolean;
  cacheBreaker?: string;
};

export const postSurvey = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const cacheBreaker = Date.now().toString();
  const result = await fetch(`/_api/survey?cb=${cacheBreaker}`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as { error?: string; versionMismatch?: boolean; cacheBreaker?: string };
    const error = new Error(errorObject.error || "An unknown error occurred");
    (error as any).versionMismatch = errorObject.versionMismatch;
    (error as any).cacheBreaker = errorObject.cacheBreaker;
    throw error;
  }
  return superjson.parse<OutputType>(await result.text());
};