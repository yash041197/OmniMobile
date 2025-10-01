import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { db } from "../../../helpers/db";
import superjson from "superjson";

function escapeCsvValue(value: any): string {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  // If the string contains a comma, double quote, or newline, enclose it in double quotes
  if (/[",\r\n]/.test(str)) {
    // Within a quoted string, any double quotes must be escaped by another double quote
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });
      const data = await db
        .selectFrom("waitingList")
        .leftJoin(
          "waitlistSurveyResponses",
          "waitlistSurveyResponses.waitlistId",
          "waitingList.id"
        )
        .selectAll("waitingList")
        .selectAll("waitlistSurveyResponses")
        .orderBy("waitingList.requestedAt", "asc")
        .execute();

      if (data.length === 0) {
        return new Response("No data to export.", {
          headers: { "Content-Type": "text/plain" },
        });
      }

      const headers = [
        "waitlistId", "displayName", "email", "status", "requestedAt",
        "surveyId", "excitedFeatures", "stressfulTasks", "paymentPreference",
        "pricingPreference", "timeValue", "wantsEarlyAccess"
      ];
      
      const csvRows = [headers.join(",")];

      for (const row of data) {
        const values = [
          row.waitlistId,
          row.displayName,
          row.email,
          row.status,
          row.requestedAt?.toISOString(),
          row.id,
          Array.isArray(row.excitedFeatures) ? row.excitedFeatures.join(";") : "",
          Array.isArray(row.stressfulTasks) ? row.stressfulTasks.join(";") : "",
          row.paymentPreference,
          row.pricingPreference,
          row.timeValue,
          row.wantsEarlyAccess
        ].map(escapeCsvValue);
        csvRows.push(values.join(","));
      }

      const csvString = csvRows.join("\n");

      return new Response(csvString, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="waitlist_export.csv"',
        },
      });
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }
    console.error("Error exporting waitlist data:", error);
    if (error instanceof Error) {
      return new Response(superjson.stringify({ error: error.message }), { status: 400 });
    }
    return new Response(superjson.stringify({ error: "An unknown error occurred" }), { status: 500 });
  }
}