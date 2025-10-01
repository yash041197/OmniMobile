import {Kysely, CamelCasePlugin, Transaction, IsolationLevel} from 'kysely'
import {PostgresJSDialect} from 'kysely-postgres-js'
import {DB} from './schema'
import postgres from 'postgres'

export const db = new Kysely<DB>({
  plugins: [new CamelCasePlugin()],
  dialect: new PostgresJSDialect({
    postgres: postgres(process.env.FLOOT_DATABASE_URL, {
      prepare: false,
      idle_timeout: 10,
      max: 3,
    }),
  }),
})

export interface TransactionOptions {
  isolationLevel?: IsolationLevel;
  maxRetries?: number;
  retryDelayMs?: number;
}

export class TransactionError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message);
    this.name = 'TransactionError';
  }
}

export class SerializationFailureError extends TransactionError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'SerializationFailureError';
  }
}

/**
 * Execute a callback within a database transaction with comprehensive error handling
 * and automatic rollback on failures.
 */
export async function withTransaction<T>(
  callback: (trx: Transaction<DB>) => Promise<T>,
  options: TransactionOptions = {}
): Promise<T> {
  const {
    isolationLevel = 'read committed',
    maxRetries = 3,
    retryDelayMs = 100
  } = options;

  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Transaction attempt ${attempt + 1}/${maxRetries + 1} with isolation level: ${isolationLevel}`);
      
      const result = await db.transaction()
        .setIsolationLevel(isolationLevel)
        .execute(async (trx) => {
          try {
            const startTime = Date.now();
            const result = await callback(trx);
            const duration = Date.now() - startTime;
            
            console.log(`Transaction completed successfully in ${duration}ms`);
            return result;
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error('Transaction callback failed:', errorMessage);
            throw error;
          }
        });

      return result;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Check if this is a serialization failure that can be retried
      if (isSerializationFailure(lastError) && attempt < maxRetries) {
        console.warn(`Serialization failure on attempt ${attempt + 1}, retrying in ${retryDelayMs}ms...`);
        await sleep(retryDelayMs * (attempt + 1)); // Exponential backoff
        continue;
      }
      
      // For other errors or max retries reached, throw immediately
      const wrappedError = lastError instanceof TransactionError 
        ? lastError 
        : new TransactionError(`Transaction failed after ${attempt + 1} attempts: ${lastError.message}`, lastError);
      
      console.error('Transaction failed permanently:', wrappedError.message);
      throw wrappedError;
    }
  }

  // This should never be reached, but TypeScript requires it
  throw new TransactionError(`Transaction failed after ${maxRetries + 1} attempts`, lastError || undefined);
}

/**
 * Execute a callback within a SERIALIZABLE transaction for maximum data integrity.
 * Automatically retries on serialization failures.
 */
export async function withSerializableTransaction<T>(
  callback: (trx: Transaction<DB>) => Promise<T>,
  maxRetries = 5
): Promise<T> {
  return withTransaction(callback, {
    isolationLevel: 'serializable',
    maxRetries,
    retryDelayMs: 50
  });
}

/**
 * Execute multiple operations in a single transaction with comprehensive error handling.
 * Useful for complex operations that span multiple tables.
 */
export async function executeInTransaction<T>(
  operations: Array<(trx: Transaction<DB>) => Promise<any>>,
  options: TransactionOptions = {}
): Promise<T[]> {
  return withTransaction(async (trx) => {
    const results: T[] = [];
    
    console.log(`Executing ${operations.length} operations in transaction`);
    
    for (let i = 0; i < operations.length; i++) {
      try {
        const result = await operations[i](trx);
        results.push(result);
        console.log(`Operation ${i + 1}/${operations.length} completed`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Operation ${i + 1}/${operations.length} failed:`, errorMessage);
        throw new TransactionError(`Operation ${i + 1} failed: ${errorMessage}`, error instanceof Error ? error : undefined);
      }
    }
    
    return results;
  }, options);
}

/**
 * Health check for database connection
 */
export async function checkDatabaseHealth(): Promise<{ healthy: boolean; latencyMs: number; error?: string }> {
  try {
    const startTime = Date.now();
    await db.selectFrom('users').select('id').limit(1).execute();
    const latencyMs = Date.now() - startTime;
    
    console.log(`Database health check passed (${latencyMs}ms)`);
    return { healthy: true, latencyMs };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Database health check failed:', errorMessage);
    return { 
      healthy: false, 
      latencyMs: -1, 
      error: errorMessage 
    };
  }
}

/**
 * Gracefully close database connections
 */
export async function closeDatabase(): Promise<void> {
  try {
    await db.destroy();
    console.log('Database connections closed successfully');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Error closing database connections:', errorMessage);
    throw new Error(`Failed to close database: ${errorMessage}`);
  }
}

// Helper functions

function isSerializationFailure(error: Error): boolean {
  const message = error.message.toLowerCase();
  const pgErrorCodes = ['40001', '40P01']; // PostgreSQL serialization failure codes
  
  return (
    message.includes('serialization failure') ||
    message.includes('could not serialize') ||
    message.includes('deadlock detected') ||
    pgErrorCodes.some(code => message.includes(code))
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Export types for external use
export type { Transaction } from 'kysely';
export type DatabaseTransaction = Transaction<DB>;