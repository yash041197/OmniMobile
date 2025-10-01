import { getServerUserSession } from '../../helpers/getServerUserSession';
import { db } from '../../helpers/db';
import { schema, OutputType } from './consent_POST.schema';
import superjson from 'superjson';
import { ConsentType, consentTypes } from '../../helpers/consentConstants';
import { Transaction } from 'kysely';
import { DB } from '../../helpers/schema';

async function updateUserConsents(
  trx: Transaction<DB>,
  userId: number,
  consents: Record<ConsentType, boolean>,
  version: string,
  ipAddress: string | null,
  userAgent: string | null
) {
  const existingConsents = await trx
    .selectFrom('userConsents')
    .selectAll()
    .where('userId', '=', userId)
    .execute();

  const existingMap = new Map(existingConsents.map(c => [c.consentType, c.granted]));

  for (const type of consentTypes) {
    const hasConsent = consents[type] ?? false;
    const hadConsent = existingMap.get(type);

    if (hasConsent !== hadConsent) {
      // Consent status has changed, update/insert and log it
      await trx
        .insertInto('userConsents')
        .values({
          userId,
          consentType: type,
          granted: hasConsent,
          version,
          updatedAt: new Date(),
        })
        .onConflict(oc => oc
          .columns(['userId', 'consentType'])
          .doUpdateSet({
            granted: hasConsent,
            version,
            updatedAt: new Date(),
          })
        )
        .execute();

      await trx
        .insertInto('consentAuditLog')
        .values({
          userId,
          consentType: type,
          action: hasConsent ? 'granted' : 'revoked',
          version,
          ipAddress,
          userAgent,
          source: 'user_settings',
        })
        .execute();
    } else if (hadConsent !== undefined) {
      // Consent status is the same, but we might need to update the version
      await trx
        .updateTable('userConsents')
        .set({ version, updatedAt: new Date() })
        .where('userId', '=', userId)
        .where('consentType', '=', type)
        .execute();
    }
  }
}

export async function handle(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const { consents, version } = schema.parse(json);
    const ipAddress = request.headers.get('x-forwarded-for') ?? null;
    const userAgent = request.headers.get('user-agent') ?? null;

    await db.transaction().execute(async (trx) => {
      await updateUserConsents(trx, user.id, consents, version, ipAddress, userAgent);
    });

    return new Response(superjson.stringify({ success: true } satisfies OutputType), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'UnauthorizedError') {
      return new Response(superjson.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    console.error('Error updating user consent:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(superjson.stringify({ error: 'Failed to update consent settings.', details: errorMessage }), { status: 500 });
  }
}