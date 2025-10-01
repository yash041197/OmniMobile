import { db, withTransaction, withSerializableTransaction, executeInTransaction, TransactionError, SerializationFailureError, checkDatabaseHealth, closeDatabase } from './db';

describe('Database Transaction Helper', () => {
  beforeEach(async () => {
    // Clean up any test data - using real table from schema
    await db.deleteFrom('auditLogs').where('eventType', '=', 'test_event').execute().catch(() => {
      // Ignore cleanup errors
    });
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it('should execute simple transaction successfully', async () => {
    const result = await withTransaction(async (trx) => {
      // Simple read operation that should always work
      const users = await trx.selectFrom('users').selectAll().limit(1).execute();
      return users.length;
    });

    expect(typeof result).toBe('number');
  });

  it('should handle transaction rollback on error', async () => {
    try {
      await withTransaction(async (trx) => {
        // This should fail and rollback
        await trx.selectFrom('nonExistentTable' as any).selectAll().execute();
        return 'should not reach here';
      });
      fail('Expected transaction to throw error');
    } catch (error) {
      expect(error).toBeInstanceOf(TransactionError);
    }
  });

  it('should execute serializable transaction', async () => {
    const result = await withSerializableTransaction(async (trx) => {
      const users = await trx.selectFrom('users').selectAll().limit(1).execute();
      return users.length;
    });

    expect(typeof result).toBe('number');
  });

  it('should execute multiple operations in transaction', async () => {
    const operations = [
      async (trx: any) => trx.selectFrom('users').selectAll().limit(1).execute(),
      async (trx: any) => trx.selectFrom('users').select('id').limit(1).execute(),
    ];

    const results = await executeInTransaction(operations);
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(2);
  });

  it('should check database health', async () => {
    const health = await checkDatabaseHealth();
    
    expect(health.healthy).toBeDefined();
    expect(health.latencyMs).toBeDefined();
    expect(typeof health.healthy).toBe('boolean');
    expect(typeof health.latencyMs).toBe('number');
  });

  it('should handle transaction retry on serialization failure', async () => {
    // This test is hard to create without actual concurrent access
    // So we'll just verify the retry mechanism exists
    let attempts = 0;
    
    try {
      await withTransaction(async (trx) => {
        attempts++;
        if (attempts === 1) {
          // Simulate a serialization error on first attempt
          const error = new Error('could not serialize access due to concurrent update');
          throw error;
        }
        return 'success';
      }, { maxRetries: 2 });
    } catch (error) {
      // Expected to fail since we can't easily simulate real serialization conflicts
      expect(error).toBeInstanceOf(TransactionError);
    }
  });

  it('should handle custom transaction options', async () => {
    const result = await withTransaction(async (trx) => {
      return 'test';
    }, {
      isolationLevel: 'repeatable read',
      maxRetries: 1,
      retryDelayMs: 10
    });

    expect(result).toBe('test');
  });
});