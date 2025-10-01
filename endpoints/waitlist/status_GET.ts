import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";

export async function handle(request: Request) {
  try {
    // Force redeployment: Fix Boolean conversion for survey response handling
    const { user } = await getServerUserSession(request);
    
    // Debug logging: User email from session
    console.log("DEBUG - User email from session:", user.email);

    // Check if user has a waitlist entry and if they've completed the survey
    const waitlistEntry = await db
      .selectFrom("waitingList")
      .leftJoin("waitlistSurveyResponses", "waitingList.id", "waitlistSurveyResponses.waitlistId")
      .select([
        "waitingList.status",
        "waitingList.positionInQueue", 
        "waitingList.approvedAt",
        "waitlistSurveyResponses.id as surveyResponseId"
      ])
      .where("waitingList.email", "=", user.email)
      .executeTakeFirst();

    // Debug logging: Complete raw waitlistEntry object from database query
    console.log("DEBUG - Raw waitlistEntry object from database:", JSON.stringify(waitlistEntry, null, 2));

    if (!waitlistEntry) {
      console.log("DEBUG - No waitlist entry found, returning hasEntry: false");
      return Response.json({ hasEntry: false, hasCompletedSurvey: false });
    }

    // Debug logging: surveyResponseId value and type before Boolean conversion
    console.log("DEBUG - surveyResponseId value:", waitlistEntry.surveyResponseId);
    console.log("DEBUG - surveyResponseId type:", typeof waitlistEntry.surveyResponseId);
    console.log("DEBUG - surveyResponseId === null:", waitlistEntry.surveyResponseId === null);
    console.log("DEBUG - surveyResponseId === undefined:", waitlistEntry.surveyResponseId === undefined);

    // Properly handle null values from left join - Boolean() converts null to false
    const hasCompletedSurvey = Boolean(waitlistEntry.surveyResponseId);
    
    // Debug logging: Boolean conversion result
    console.log("DEBUG - Boolean conversion result (hasCompletedSurvey):", hasCompletedSurvey);

    const finalResponse = {
      hasEntry: true,
      hasCompletedSurvey,
      status: waitlistEntry.status,
      positionInQueue: waitlistEntry.positionInQueue,
      approvedAt: waitlistEntry.approvedAt,
    };

    // Debug logging: Complete final response object being sent
    console.log("DEBUG - Final response object being sent:", JSON.stringify(finalResponse, null, 2));

    return Response.json(finalResponse);
  } catch (error) {
    console.error("Failed to get waitlist status:", error);
    return Response.json(
      { error: "Failed to get waitlist status" },
      { status: 500 }
    );
  }
}