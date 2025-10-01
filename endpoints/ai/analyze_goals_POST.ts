import { schema, OutputType } from "./analyze_goals_POST.schema";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import { OpenAI } from "openai";
import { aiModelRouter } from "../../helpers/aiModelRouter";
import superjson from "superjson";
import { sanitizeForAI, rehydrateData, RedactionLevel } from "../../helpers/aiDataPrivacy";
import { LATEST_CONSENT_VERSION } from "../../helpers/consentConstants";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    console.log(`AI Goal Analysis - Checking consent for user ${user.id}`, {
      userId: user.id,
      consentType: 'goal_analysis',
      requiredVersion: LATEST_CONSENT_VERSION,
      timestamp: new Date().toISOString()
    });

    const userConsent = await db
      .selectFrom("userConsents")
      .select(["granted", "version"])
      .where("userId", "=", user.id)
      .where("consentType", "=", "goal_analysis")
      .executeTakeFirst();

    console.log(`AI Goal Analysis - Consent query result for user ${user.id}:`, {
      userId: user.id,
      consentExists: !!userConsent,
      consentGranted: userConsent?.granted,
      consentVersion: userConsent?.version,
      requiredVersion: LATEST_CONSENT_VERSION,
      isVersionMatch: userConsent?.version === LATEST_CONSENT_VERSION,
      rawConsentData: userConsent
    });

    if (!userConsent || !userConsent.granted || userConsent.version !== LATEST_CONSENT_VERSION) {
      const rejectionReason = !userConsent 
        ? 'no_consent_record'
        : !userConsent.granted 
        ? 'consent_not_granted'
        : userConsent.version !== LATEST_CONSENT_VERSION
        ? 'version_mismatch'
        : 'unknown';

      console.log(`AI Goal Analysis - CONSENT REJECTED for user ${user.id}:`, {
        userId: user.id,
        rejectionReason,
        consentExists: !!userConsent,
        consentGranted: userConsent?.granted,
        currentVersion: userConsent?.version,
        requiredVersion: LATEST_CONSENT_VERSION,
        versionComparison: {
          current: userConsent?.version,
          required: LATEST_CONSENT_VERSION,
          isMatch: userConsent?.version === LATEST_CONSENT_VERSION,
          isString: typeof userConsent?.version === 'string',
          requiredIsString: typeof LATEST_CONSENT_VERSION === 'string'
        },
        timestamp: new Date().toISOString()
      });

      return new Response(
        superjson.stringify({ 
          error: "AI goal analysis requires your consent. Please update your privacy preferences to continue using this feature." 
        }),
        { status: 403 }
      );
    }

    console.log(`AI Goal Analysis - Consent APPROVED for user ${user.id}`, {
      userId: user.id,
      consentVersion: userConsent.version,
      requiredVersion: LATEST_CONSENT_VERSION,
      timestamp: new Date().toISOString()
    });

    await logAiDataProcessing(user.id, 'goal_analysis_request', {
      goalCount: 0 
    });

    const goals = await db
      .selectFrom("goals")
      .selectAll()
      .where("userId", "=", user.id)
      .execute();

    if (goals.length === 0) {
      return new Response(
        superjson.stringify({
          analysis:
            "You don't have any goals yet. Add some goals so I can provide insights!",
        } satisfies OutputType)
      );
    }

    await logAiDataProcessing(user.id, 'goal_analysis_request', {
      goalCount: goals.length
    });

    const goalsData = goals.map((g) => ({
      title: g.title,
      description: g.description,
      status: g.status,
      priority: g.priority,
      progress: g.progress,
      dueDate: g.dueDate,
    }));

    const redactionLevel: RedactionLevel = 'standard';
    const { sanitizedData: sanitizedGoals, anonymizationMap } = sanitizeForAI(
      goalsData, 
      redactionLevel,
      { userName: user.displayName }
    );

    const goalsString = JSON.stringify(sanitizedGoals);

    const prompt = `
      The user "${user.displayName}" has provided their list of goals.
      Analyze these goals and provide actionable insights, suggestions, and motivational feedback.
      Your analysis should be concise, helpful, and encouraging. Structure your response in Markdown.

      Your analysis should cover:
      1.  **Overall Summary:** A brief overview of their current goals.
      2.  **Potential Conflicts or Overlaps:** Identify any goals that might compete for the same resources or time.
      3.  **Suggestions for Improvement:** Suggest ways to make goals more specific, measurable, achievable, relevant, and time-bound (SMART).
      4.  **Prioritization Advice:** Based on due dates and priorities, suggest what they might want to focus on next.
      5.  **Motivational Message:** End with a positive and encouraging note.

      Here are the user's goals in JSON format:
      ${goalsString}
    `;

    const messages = [
      {
        role: "system" as const,
        content:
          "You are a productivity expert analyzing a user's goals. Provide clear, structured, and actionable feedback in Markdown format.",
      },
      { role: "user" as const, content: prompt },
    ];

    const modelSelection = aiModelRouter({ messages });
    
    console.log(`AI Goal Analysis - Model Selection:`, {
      model: modelSelection.model,
      confidence: modelSelection.confidence,
      reason: modelSelection.reason,
      userId: user.id,
      goalCount: goals.length,
    });

    const response = await openai.chat.completions.create({
      model: modelSelection.model,
      messages,
      ...modelSelection.config,
    });

    const analysis = response.choices[0].message.content ?? "No insights generated.";

    const rehydratedAnalysis = rehydrateData(analysis, anonymizationMap);

    await logAiDataProcessing(user.id, 'goal_analysis_response', {
      responseLength: rehydratedAnalysis.length,
      modelUsed: modelSelection.model
    });

    return new Response(superjson.stringify({ analysis: rehydratedAnalysis } satisfies OutputType));
  } catch (error) {
    console.error("Error in AI goal analysis endpoint:", error);
    
    try {
      const { user } = await getServerUserSession(request);
      await logAiDataProcessing(user.id, 'goal_analysis_error', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } catch (auditError) {
      console.error("Error logging audit event:", auditError);
    }

    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}

async function logAiDataProcessing(
  userId: number,
  eventType: string,
  details: any
) {
  try {
    console.log(`AI Data Processing Event: ${eventType}`, {
      userId,
      eventType,
      timestamp: new Date().toISOString(),
      details
    });
  } catch (error) {
    console.error("Error logging AI data processing event:", error);
  }
}