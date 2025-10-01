import { authorize, NotAuthorizedError } from '../../../helpers/authorize';
import { NotAuthenticatedError } from '../../../helpers/getSetServerSession';
import { db, withTransaction } from '../../../helpers/db';
import { schema, InputType, OutputType } from "./approve_POST.schema";
import superjson from "superjson";

class WaitlistEntryNotFoundError extends Error {
  constructor(message = "Waitlist entry not found.") {
    super(message);
    this.name = "WaitlistEntryNotFoundError";
  }
}

class UserAlreadyExistsError extends Error {
  constructor(message = "A user with this email already exists.") {
    super(message);
    this.name = "UserAlreadyExistsError";
  }
}

class AlreadyApprovedError extends Error {
  constructor(message = "This user has already been approved.") {
    super(message);
    this.name = "AlreadyApprovedError";
  }
}

export async function handle(request: Request) {
  try {
    const { user: adminUser } = await authorize(request, { allowedRoles: ["admin"] });
    
    // Parse request body
    const bodyText = await request.text();
    const body = superjson.parse(bodyText);

    // Validate input
    const { waitlistId } = schema.parse(body);

    const result = await withTransaction(async (trx) => {
      // 1. Fetch the waitlist entry
      const waitlistEntry = await trx.
      selectFrom("waitingList").
      selectAll().
      where("id", "=", waitlistId).
      executeTakeFirst();

      if (!waitlistEntry) {
        throw new WaitlistEntryNotFoundError(`Waitlist entry with ID ${waitlistId} not found.`);
      }

      // 2. Handle duplicate approvals gracefully
      if (waitlistEntry.status === "approved") {
        // Check if a user was already created from this entry
        const existingUser = await trx.
        selectFrom("users").
        select("id").
        where("email", "=", waitlistEntry.email).
        executeTakeFirst();

        if (existingUser) {
          console.log(`Waitlist user ${waitlistId} was already approved. Returning existing user ID ${existingUser.id}.`);
          return { success: true as const, userId: existingUser.id, message: "User was already approved." } satisfies OutputType;
        }
        // This case is unlikely but handled: approved status without a user.
        // We'll proceed to create the user.
      } else if (waitlistEntry.status !== "pending") {
        throw new AlreadyApprovedError(`Cannot approve user with status: ${waitlistEntry.status}.`);
      }

      // 3. Check if a user with this email already exists
      const existingUser = await trx.
      selectFrom("users").
      select("id").
      where("email", "=", waitlistEntry.email).
      executeTakeFirst();

      if (existingUser) {
        throw new UserAlreadyExistsError(`A user with email ${waitlistEntry.email} already exists.`);
      }

      // 4. Create a new user
      const newUser = await trx.
      insertInto("users").
      values({
        displayName: waitlistEntry.displayName,
        email: waitlistEntry.email,
        role: "user"
      }).
      returning("id").
      executeTakeFirstOrThrow();

      console.log(`Created new user with ID: ${newUser.id} for waitlist entry ${waitlistId}`);

      // 5. Update the waitlist entry
      await trx.
      updateTable("waitingList").
      set({
        status: "approved",
        approvedAt: new Date(),
        approvedBy: adminUser.id
      }).
      where("id", "=", waitlistId).
      execute();

      console.log(`Updated waitlist entry ${waitlistId} to 'approved'.`);

      return { success: true as const, userId: newUser.id, message: "User approved and account created successfully." } satisfies OutputType;
    });

    return new Response(superjson.stringify(result satisfies OutputType), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Error approving waitlist user:", error);
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }
    if (error instanceof WaitlistEntryNotFoundError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 404 });
    }
    if (error instanceof UserAlreadyExistsError || error instanceof AlreadyApprovedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 409 });
    }
    if (error instanceof Error) {
      return new Response(superjson.stringify({ error: error.message }), { status: 400 });
    }
    return new Response(superjson.stringify({ error: "An unknown error occurred" }), { status: 500 });
  }
}