import { schema, OutputType } from "./greeting_POST.schema";
import superjson from 'superjson'; // use superjson so that we can serialize data like Date etc.

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const result = schema.parse(json);
    // Use the "satisfies" operator to ensure the output type matches
    // And use superjson.stringify to ensure consistency with frontend code
    return new Response(superjson.stringify({ message: `Hello ${result.name}` } satisfies OutputType));
  } catch (error) {
    // throwing an error will result in 500, instead use response with a status code.
    // Error type doesn't need to match the OutputType
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(superjson.stringify({ error: errorMessage }), { status: 400 });
  }
}