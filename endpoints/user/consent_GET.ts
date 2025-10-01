import { getServerUserSession } from '../../helpers/getServerUserSession';
import { db } from '../../helpers/db';
import { OutputType } from './consent_GET.schema';
import superjson from 'superjson';
import { consentTypes } from '../../helpers/consentConstants';

export async function handle(request: Request): Promise<Response> {
  let user;
  try {
    const result = await getServerUserSession(request);
    user = result.user;
  } catch (error) {
    return new Response(superjson.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const consents = await db
      .selectFrom('userConsents')
      .selectAll()
      .where('userId', '=', user.id)
      .execute();

    const consentMap: OutputType = {
      version: null,
    };

    // Initialize all consent types to false or undefined
    consentTypes.forEach(type => {
      consentMap[type] = undefined;
    });

    let latestVersion: string | null = null;

    consents.forEach(consent => {
      if (consentTypes.includes(consent.consentType as any)) {
        (consentMap as any)[consent.consentType] = consent.granted;
        if (consent.version) {
          // Assuming all consents for a user are updated with the same version string
          latestVersion = consent.version;
        }
      }
    });

    consentMap.version = latestVersion;

    return new Response(superjson.stringify(consentMap), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching user consent:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(superjson.stringify({ error: 'Failed to fetch consent settings.', details: errorMessage }), { status: 500 });
  }
}