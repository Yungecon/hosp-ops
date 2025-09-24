import Bull, { Queue, Job } from 'bull';
import { PrismaClient } from '@prisma/client';
import { POSIngestionService, POSDataBatch } from './pos-ingestion';
import { logger } from '../utils/logger';

// Job types
export interface POSProcessingJobData {
  type: 'pos-batch-processing';
  batch: POSDataBatch;
}

export interface POSHistoryJobData {
  type: 'pos-history-processing';
  restaurantId: string;
  filePath: string;
  provider: string;
  uploadId: string;
}

export type JobData = POSProcessingJobData | POSHistoryJobData;

export class JobQueueService {
  private posProcessingQueue: Queue<POSProcessingJobData>;
  private posHistoryQueue: Queue<POSHistoryJobData>;
  private prisma: PrismaClient;
  private posIngestionService: POSIngestionService;

  constructor() {
    // Initialize Redis connection for Bull queues
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
    };

    // Create queues
    this.posProcessingQueue = new Bull<POSProcessingJobData>('pos-processing', {
      redis: redisConfig,
      defaultJobOptions: {
        removeOnComplete: 10,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    });

    this.posHistoryQueue = new Bull<POSHistoryJobData>('pos-history', {
      redis: redisConfig,
      defaultJobOptions: {
        removeOnComplete: 5,
        removeOnFail: 20,
        attempts: 2,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      },
    });

    this.prisma = new PrismaClient();
    this.posIngestionService = new POSIngestionService(this.prisma);

    this.setupJobProcessors();
    this.setupEventHandlers();
  }

  /**
   * Add a POS batch processing job to the queue
   */
  async addPOSProcessingJob(batch: POSDataBatch, priority: number = 0): Promise<Job<POSProcessingJobData>> {
    return this.posProcessingQueue.add(
      'pos-batch-processing',
      {
        type: 'pos-batch-processing',
        batch,
      },
      {
        priority,
        delay: 0,
      }
    );
  }

  /**
   * Add a POS history processing job to the queue
   */
  async addPOSHistoryJob(
    restaurantId: string,
    filePath: string,
    provider: string,
    uploadId: string
  ): Promise<Job<POSHistoryJobData>> {
    return this.posHistoryQueue.add(
      'pos-history-processing',
      {
        type: 'pos-history-processing',
        restaurantId,
        filePath,
        provider,
        uploadId,
      },
      {
        priority: 1, // Higher priority for history processing
        delay: 1000, // Small delay to allow file to be fully written
      }
    );
  }

  /**
   * Setup job processors
   */
  private setupJobProcessors(): void {
    // POS batch processing
    this.posProcessingQueue.process('pos-batch-processing', 5, async (job: Job<POSProcessingJobData>) => {
      logger.info(`Processing POS batch job ${job.id} for restaurant ${job.data.batch.restaurantId}`);
      
      try {
        const result = await this.posIngestionService.processBatch(job.data.batch);
        
        // Update job progress
        await job.progress(100);
        
        logger.info(`POS batch job ${job.id} completed:`, {
          recordsProcessed: result.recordsProcessed,
          recordsSkipped: result.recordsSkipped,
          errors: result.errors.length,
        });

        return result;
      } catch (error) {
        logger.error(`POS batch job ${job.id} failed:`, error);
        throw error;
      }
    });

    // POS history processing (for large file uploads)
    this.posHistoryQueue.process('pos-history-processing', 2, async (job: Job<POSHistoryJobData>) => {
      logger.info(`Processing POS history job ${job.id} for restaurant ${job.data.restaurantId}`);
      
      try {
        // This would handle large file processing in chunks
        // For now, we'll simulate the processing
        await job.progress(25);
        
        // In a real implementation, you would:
        // 1. Read the file from storage
        // 2. Process it in chunks
        // 3. Update progress as you go
        // 4. Clean up the file when done
        
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
        await job.progress(50);
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        await job.progress(75);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        await job.progress(100);
        
        logger.info(`POS history job ${job.id} completed`);
        
        return { success: true, message: 'History processing completed' };
      } catch (error) {
        logger.error(`POS history job ${job.id} failed:`, error);
        throw error;
      }
    });
  }

  /**
   * Setup event handlers for job monitoring
   */
  private setupEventHandlers(): void {
    // POS Processing Queue Events
    this.posProcessingQueue.on('completed', (job, result) => {
      logger.info(`POS processing job ${job.id} completed successfully`, result);
    });

    this.posProcessingQueue.on('failed', (job, err) => {
      logger.error(`POS processing job ${job.id} failed:`, err);
    });

    this.posProcessingQueue.on('stalled', (job) => {
      logger.warn(`POS processing job ${job.id} stalled`);
    });

    // POS History Queue Events
    this.posHistoryQueue.on('completed', (job, result) => {
      logger.info(`POS history job ${job.id} completed successfully`, result);
    });

    this.posHistoryQueue.on('failed', (job, err) => {
      logger.error(`POS history job ${job.id} failed:`, err);
    });

    this.posHistoryQueue.on('progress', (job, progress) => {
      logger.info(`POS history job ${job.id} progress: ${progress}%`);
    });
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(): Promise<{
    posProcessing: any;
    posHistory: any;
  }> {
    const [posProcessingStats, posHistoryStats] = await Promise.all([
      {
        waiting: await this.posProcessingQueue.getWaiting(),
        active: await this.posProcessingQueue.getActive(),
        completed: await this.posProcessingQueue.getCompleted(),
        failed: await this.posProcessingQueue.getFailed(),
      },
      {
        waiting: await this.posHistoryQueue.getWaiting(),
        active: await this.posHistoryQueue.getActive(),
        completed: await this.posHistoryQueue.getCompleted(),
        failed: await this.posHistoryQueue.getFailed(),
      },
    ]);

    return {
      posProcessing: {
        waiting: posProcessingStats.waiting.length,
        active: posProcessingStats.active.length,
        completed: posProcessingStats.completed.length,
        failed: posProcessingStats.failed.length,
      },
      posHistory: {
        waiting: posHistoryStats.waiting.length,
        active: posHistoryStats.active.length,
        completed: posHistoryStats.completed.length,
        failed: posHistoryStats.failed.length,
      },
    };
  }

  /**
   * Clean up old jobs
   */
  async cleanupJobs(): Promise<void> {
    try {
      await Promise.all([
        this.posProcessingQueue.clean(24 * 60 * 60 * 1000, 'completed'), // 24 hours
        this.posProcessingQueue.clean(7 * 24 * 60 * 60 * 1000, 'failed'), // 7 days
        this.posHistoryQueue.clean(24 * 60 * 60 * 1000, 'completed'),
        this.posHistoryQueue.clean(7 * 24 * 60 * 60 * 1000, 'failed'),
      ]);
      logger.info('Job cleanup completed');
    } catch (error) {
      logger.error('Job cleanup failed:', error);
    }
  }

  /**
   * Graceful shutdown
   */
  async shutdown(): Promise<void> {
    logger.info('Shutting down job queues...');
    await Promise.all([
      this.posProcessingQueue.close(),
      this.posHistoryQueue.close(),
    ]);
    await this.prisma.$disconnect();
    logger.info('Job queues shut down successfully');
  }
}

// Export singleton instance
export const jobQueueService = new JobQueueService();