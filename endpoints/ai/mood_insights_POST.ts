import { schema, OutputType } from "./mood_insights_POST.schema";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import superjson from "superjson";
import OpenAI from 'openai';
import { aiModelRouter } from "../../helpers/aiModelRouter";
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

    // Check user consent for mood insights feature
    const userConsent = await db
      .selectFrom("userConsents")
      .select(["granted", "version"])
      .where("userId", "=", user.id)
      .where("consentType", "=", "mood_insights")
      .executeTakeFirst();

    console.log(`Consent check for user ${user.id}:`, {
      userId: user.id,
      consentFound: !!userConsent,
      granted: userConsent?.granted,
      consentVersion: userConsent?.version,
      requiredVersion: LATEST_CONSENT_VERSION,
      versionMatch: userConsent?.version === LATEST_CONSENT_VERSION
    });

    // Verify user has granted consent and it's the latest version
    if (!userConsent || !userConsent.granted || userConsent.version !== LATEST_CONSENT_VERSION) {
      console.log(`AI mood insights access denied for user ${user.id}: consent not granted or outdated`, {
        userId: user.id,
        hasConsent: !!userConsent?.granted,
        consentVersion: userConsent?.version,
        requiredVersion: LATEST_CONSENT_VERSION,
        reasonForDenial: !userConsent ? 'no_consent_record' : 
                        !userConsent.granted ? 'consent_not_granted' : 
                        'version_mismatch'
      });

      return new Response(
        superjson.stringify({ 
          error: "AI mood insights requires your consent. Please update your privacy preferences to continue using this feature." 
        }),
        { status: 403 }
      );
    }

    // Log AI data processing event for audit compliance
    await logAiDataProcessing(user.id, 'mood_insights_request', {
      moodLogCount: 0 // Will be updated below
    });

    // Fetch the last 30 days of mood logs for the user
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const moodLogs = await db
      .selectFrom('moodLogs')
      .select(['moodValue', 'notes', 'loggedAt'])
      .where('userId', '=', user.id)
      .where('loggedAt', '>=', thirtyDaysAgo)
      .orderBy('loggedAt', 'desc')
      .limit(30)
      .execute();

    if (moodLogs.length < 3) {
      return new Response(
        superjson.stringify({ error: "Not enough mood data to generate insights. Please log your mood for at least 3 days." }),
        { status: 400 }
      );
    }

    // Update audit log with actual mood log count
    await logAiDataProcessing(user.id, 'mood_insights_request', {
      moodLogCount: moodLogs.length
    });

    const moodLogsData = moodLogs.map(log => {
      const logDate = log.loggedAt ? new Date(log.loggedAt).toLocaleDateString() : 'Unknown date';
      return `- On ${logDate}, mood was ${log.moodValue}/5. Notes: ${log.notes || 'N/A'}`;
    }).join('\n');

    // Sanitize mood data before sending to OpenAI
    const redactionLevel: RedactionLevel = 'standard';
    const { sanitizedData: sanitizedMoodLogs, anonymizationMap } = sanitizeForAI(
      moodLogsData, 
      redactionLevel,
      { userName: user.displayName }
    );

    const formattedMoodLogs = sanitizedMoodLogs;

    const systemPrompt = `You are an empathetic and insightful AI wellness coach. Your goal is to analyze a user's mood logs to provide encouraging, actionable, and personalized feedback. The user's mood is rated on a scale of 1 (very negative) to 5 (very positive).

Analyze the following mood data for the user "${user.displayName}":
${formattedMoodLogs}

Based on this data, provide two sets of insights in a JSON object format with two keys: "positiveObservations" and "improvementSuggestions".
- "positiveObservations": Identify and praise positive patterns, consistencies, or high points. Be specific and encouraging. Frame these as things the user is doing well.
- "improvementSuggestions": Offer gentle, practical, and actionable advice to help improve their mood or manage low points. If there are potential correlations (e.g., low moods on weekends), mention them as a point of reflection. Avoid being preachy or overly clinical.

Rules:
- The output MUST be a valid JSON object.
- Each key should contain an array of strings, with each string being a distinct point.
- Provide 2-3 points for each category.
- Keep the tone supportive and positive, even when giving suggestions.
- Do not include any text outside of the JSON object.
`;

    const modelSelection = aiModelRouter({
      messages: [{ role: "system", content: systemPrompt }],
    });

    console.log(`AI Model Router selected for mood insights: ${modelSelection.model}`, {
      reason: modelSelection.reason,
      userId: user.id,
    });

    const response = await openai.chat.completions.create({
      model: modelSelection.model,
      messages: [{ role: "system", content: systemPrompt }],
      response_format: { type: "json_object" },
      temperature: 0.6,
      max_tokens: 500,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("OpenAI returned an empty response.");
    }

    const insights = JSON.parse(content) as OutputType;

    // Basic validation of the parsed object
    if (!Array.isArray(insights.positiveObservations) || !Array.isArray(insights.improvementSuggestions)) {
        throw new Error("OpenAI returned an invalid JSON structure.");
    }

    // Rehydrate the insights with original data before returning to user
    const rehydratedInsights = rehydrateData(insights, anonymizationMap);

    // Log successful AI interaction
    await logAiDataProcessing(user.id, 'mood_insights_response', {
      positiveObservationsCount: rehydratedInsights.positiveObservations.length,
      improvementSuggestionsCount: rehydratedInsights.improvementSuggestions.length,
      modelUsed: modelSelection.model
    });

    return new Response(superjson.stringify(rehydratedInsights satisfies OutputType), {
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in AI mood insights endpoint:", error);
    
    // Log error for audit
    try {
      const { user } = await getServerUserSession(request);
      await logAiDataProcessing(user.id, 'mood_insights_error', {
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
    // Create an audit log entry for AI data processing
    console.log(`AI Data Processing Event: ${eventType}`, {
      userId,
      eventType,
      timestamp: new Date().toISOString(),
      details
    });

    // Note: In a production system, you might want to store these logs in a dedicated table
    // For now, we're using console.log for audit trail
  } catch (error) {
    console.error("Error logging AI data processing event:", error);
  }
}