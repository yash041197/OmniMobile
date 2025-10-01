import { db } from "../../../helpers/db";
import { getServerUserSession } from "../../../helpers/getServerUserSession";
import { schema, OutputType } from "./week_GET.schema";
import superjson from "superjson";
import { startOfWeek, endOfWeek } from 'date-fns';

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const url = new URL(request.url);
    const weekOfParam = url.searchParams.get('weekOf');
    
    // Parse YYYY-MM-DD format and construct UTC date to prevent timezone shifts
    let weekOf: Date;
    if (weekOfParam && /^\d{4}-\d{2}-\d{2}$/.test(weekOfParam)) {
      const [year, month, day] = weekOfParam.split('-').map(Number);
      weekOf = new Date(Date.UTC(year, month - 1, day)); // month is 0-indexed
    } else if (weekOfParam) {
      // Fallback for any other date format, but construct as UTC
      const parsedDate = new Date(weekOfParam);
      weekOf = new Date(Date.UTC(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate()));
    } else {
      // Default to current date as UTC
      const now = new Date();
      weekOf = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    }

    const weekStart = startOfWeek(weekOf, { weekStartsOn: 1 }); // Monday
    const weekEnd = endOfWeek(weekOf, { weekStartsOn: 1 });

    const events = await db
      .selectFrom("calendarEvents")
      .selectAll()
      .where("userId", "=", user.id)
      .where("startTime", "<=", weekEnd)
      .where("endTime", ">=", weekStart)
      .orderBy("startTime", "asc")
      .execute();

    const response: OutputType = events as unknown as OutputType;

    return new Response(superjson.stringify(response), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching week's events:", error);
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}