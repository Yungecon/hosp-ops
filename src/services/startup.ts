import { logger } from '../utils/logger';
import { jobQueueService } from './job-queue';

export class StartupService {
  private static instance: StartupService;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): StartupService {
    if (!StartupService.instance) {
      StartupService.instance = new StartupService();
    }
    return StartupService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('Startup service already initialized');
      return;
    }

    try {
      logger.info('Initializing application services...');

      // Initialize job queue service
      logger.info('Job queue service initialized');

      // Setup graceful shutdown handlers
      this.setupGracefulShutdown();

      this.isInitialized = true;
      logger.info('Application services initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize application services:', error);
      throw error;
    }
  }

  private setupGracefulShutdown(): void {
    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}, starting graceful shutdown...`);
      
      try {
        // Shutdown job queues
        await jobQueueService.shutdown();
        
        logger.info('Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during graceful shutdown:', error);
        process.exit(1);
      }
    };

    // Handle different shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception:', error);
      gracefulShutdown('uncaughtException');
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection at:', promise, 'reason:', reason);
      gracefulShutdown('unhandledRejection');
    });
  }

  async cleanup(): Promise<void> {
    if (!this.isInitialized) {
      return;
    }

    try {
      logger.info('Cleaning up application services...');
      
      // Cleanup job queues
      await jobQueueService.cleanupJobs();
      
      logger.info('Application services cleanup completed');
    } catch (error) {
      logger.error('Error during cleanup:', error);
    }
  }
}

export const startupService = StartupService.getInstance();