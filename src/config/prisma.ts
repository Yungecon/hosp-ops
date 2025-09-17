import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

// Extend PrismaClient with custom methods if needed
class ExtendedPrismaClient extends PrismaClient {
  constructor() {
    super({
      log: [
        {
          emit: 'event',
          level: 'query',
        },
        {
          emit: 'event',
          level: 'error',
        },
        {
          emit: 'event',
          level: 'info',
        },
        {
          emit: 'event',
          level: 'warn',
        },
      ],
    });

    // Log database queries in development
    if (process.env.NODE_ENV === 'development') {
      this.$on('query', (e) => {
        logger.debug('Database Query', {
          query: e.query,
          params: e.params,
          duration: `${e.duration}ms`,
        });
      });
    }

    // Log database errors
    this.$on('error', (e) => {
      logger.error('Database Error', {
        message: e.message,
        target: e.target,
      });
    });

    // Log database info
    this.$on('info', (e) => {
      logger.info('Database Info', {
        message: e.message,
        target: e.target,
      });
    });

    // Log database warnings
    this.$on('warn', (e) => {
      logger.warn('Database Warning', {
        message: e.message,
        target: e.target,
      });
    });
  }

  /**
   * Gracefully disconnect from the database
   */
  async gracefulShutdown(): Promise<void> {
    logger.info('Disconnecting from database...');
    await this.$disconnect();
    logger.info('Database connection closed');
  }

  /**
   * Health check for database connection
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      logger.error('Database health check failed', { error });
      return false;
    }
  }

  /**
   * Get database connection info
   */
  async getConnectionInfo(): Promise<{
    connected: boolean;
    version?: string;
    database?: string;
  }> {
    try {
      const result = await this.$queryRaw<Array<{ version: string }>>`SELECT version()`;
      const dbResult = await this.$queryRaw<Array<{ current_database: string }>>`SELECT current_database()`;
      
      return {
        connected: true,
        version: result[0]?.version,
        database: dbResult[0]?.current_database,
      };
    } catch (error) {
      logger.error('Failed to get database connection info', { error });
      return { connected: false };
    }
  }
}

// Create a singleton instance
const prisma = new ExtendedPrismaClient();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await prisma.gracefulShutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.gracefulShutdown();
  process.exit(0);
});

export { prisma };
export default prisma;