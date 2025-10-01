import superjson from "superjson";
import { db, withSerializableTransaction } from "../helpers/db";
import { schema, OutputType } from "./survey_POST.schema";
import { Transaction } from "kysely";
import { DB } from "../helpers/schema";


// Helper function to clean data for PostgreSQL insertion
function cleanDataForDatabase(data: any) {
  const cleaned: any = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) {
      cleaned[key] = null;
    } else if (Array.isArray(value) && value.length === 0) {
      // PostgreSQL array fields that are NOT NULL need at least an empty array, not null
      cleaned[key] = [];
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}



async function handleSurvey(request: Request): Promise<Response> {
  try {
    const json = superjson.parse(await request.text());
    const surveyData = schema.parse(json);

    console.log("Survey submission for email:", surveyData.email);

    // Version validation to prevent schema mismatches - more flexible approach
    const CURRENT_SURVEY_VERSION = "2024.1.0";
    const SUPPORTED_VERSIONS = ["2024.1.0", "1.0.0"]; // Support legacy version temporarily
    
    if (!SUPPORTED_VERSIONS.includes(surveyData.version)) {
      console.warn(`Version mismatch detected. Expected: ${CURRENT_SURVEY_VERSION}, Received: ${surveyData.version}`);
      
      const cacheBreaker = Date.now().toString();
      return new Response(
        superjson.stringify({ 
          error: "Survey version mismatch. Please refresh your browser to get the latest version.",
          versionMismatch: true,
          cacheBreaker: cacheBreaker,
          supportedVersions: SUPPORTED_VERSIONS,
          currentVersion: CURRENT_SURVEY_VERSION
        }),
        { 
          status: 409, 
          headers: { 
            "Content-Type": "application/json",
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
          }
        }
      );
    }
    
    // Log version usage for monitoring
    if (surveyData.version !== CURRENT_SURVEY_VERSION) {
      console.info(`Survey submitted with legacy version: ${surveyData.version}`);
    }

    // Clean data to handle undefined values and empty arrays
    const cleanedSurveyData = cleanDataForDatabase(surveyData);

    console.log("Cleaned survey data:", cleanedSurveyData);

    // Wrap entire operation in a SERIALIZABLE transaction to ensure data integrity
    await withSerializableTransaction(async (trx: Transaction<DB>) => {
      // Find the waitlist entry by email
        const waitlistEntry = await trx
          .selectFrom("waitingList")
          .select(["id", "email", "displayName", "status"])
          .where("email", "=", surveyData.email)
          .executeTakeFirst();

        console.log("Waiting list lookup result:", waitlistEntry);

        if (!waitlistEntry) {
          console.log("User not found on waiting list:", surveyData.email);
          throw new Error("Email not found on waitlist. Please join the waitlist first.");
        }

        console.log("Using waiting list entry:", waitlistEntry);

        // Check if survey response already exists
        const existingResponse = await trx
          .selectFrom("waitlistSurveyResponses")
          .select("id")
          .where("waitlistId", "=", waitlistEntry.id)
          .executeTakeFirst();

        if (existingResponse) {
          console.log("Survey response already exists, updating...");
          // Update existing survey response
          await trx
            .updateTable("waitlistSurveyResponses")
            .set({
              stressfulTasks: cleanedSurveyData.stressfulTasks,
              stressfulTasksOther: cleanedSurveyData.stressfulTasksOther,
              currentHandling: cleanedSurveyData.currentHandling,
              timeValue: cleanedSurveyData.timeValue,
              excitedFeatures: cleanedSurveyData.excitedFeatures,
              extraTimeUsage: cleanedSurveyData.extraTimeUsage,
              pricingPreference: cleanedSurveyData.pricingPreference,
              paymentPreference: cleanedSurveyData.paymentPreference,
              wantsEarlyAccess: cleanedSurveyData.wantsEarlyAccess,
              updatedAt: new Date(),
            })
            .where("id", "=", existingResponse.id)
            .execute();
        } else {
          console.log("Creating new survey response...");
          // Insert new survey response
          await trx
            .insertInto("waitlistSurveyResponses")
            .values({
              waitlistId: waitlistEntry.id,
              stressfulTasks: cleanedSurveyData.stressfulTasks,
              stressfulTasksOther: cleanedSurveyData.stressfulTasksOther,
              currentHandling: cleanedSurveyData.currentHandling,
              timeValue: cleanedSurveyData.timeValue,
              excitedFeatures: cleanedSurveyData.excitedFeatures,
              extraTimeUsage: cleanedSurveyData.extraTimeUsage,
              pricingPreference: cleanedSurveyData.pricingPreference,
              paymentPreference: cleanedSurveyData.paymentPreference,
              wantsEarlyAccess: cleanedSurveyData.wantsEarlyAccess,
            })
            .execute();
        }

        // Update waiting list status if they want early access
        if (cleanedSurveyData.wantsEarlyAccess) {
          console.log("User wants early access, updating status to early_access_requested...");
          await trx
            .updateTable("waitingList")
            .set({ 
              status: "early_access_requested",
              updatedAt: new Date()
            })
            .where("id", "=", waitlistEntry.id)
            .execute();
        }

        // Transaction completed successfully
        console.log("Survey submission transaction completed successfully");
    });

    console.log("Survey submission completed successfully");

    const response: OutputType = {
      success: true,
      message: "Survey submitted successfully.",
    };

    return new Response(superjson.stringify(response), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error handling survey submission:", error);
    
    // Enhanced error logging
    if (error instanceof Error) {
      console.error("Error details:", {
        name: error.name,
        message: error.message,
        stack: error.stack,
      });
      
      // Check for specific database errors
      if (error.message.includes("cannot encode parameter undefined")) {
        console.error("Database parameter encoding error - undefined value passed to PostgreSQL");
        return new Response(
          superjson.stringify({ 
            error: "Failed to submit survey due to invalid data format. Please try again." 
          }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
      
      if (error.message.includes("violates not-null constraint") || 
          error.message.includes("null value in column")) {
        console.error("Database constraint violation - required field missing");
        return new Response(
          superjson.stringify({ 
            error: "Failed to submit survey due to missing required information. Please ensure all fields are completed." 
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    // Return user-friendly error message for failed submissions
    const errorMessage = error instanceof Error 
      ? "Failed to submit survey. Please check your responses and try again." 
      : "An unexpected error occurred while submitting your survey.";
      
    return new Response(
      superjson.stringify({ error: errorMessage }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

export const handle = handleSurvey;