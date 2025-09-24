import { PrismaClient } from '@prisma/client';
import { POSConnectorFactory, POSProvider, RawPOSData, NormalizedPOSData } from './pos-connector';
import { logger } from '../utils/logger';
import { OrderItem } from '../types/database';

export interface POSIngestionResult {
  success: boolean;
  recordsProcessed: number;
  recordsSkipped: number;
  errors: string[];
  duplicates: number;
}

export interface POSDataBatch {
  restaurantId: string;
  provider: POSProvider;
  data: any[];
  uploadId?: string;
}

export class POSIngestionService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Process a batch of POS data from various sources
   */
  async processBatch(batch: POSDataBatch): Promise<POSIngestionResult> {
    const result: POSIngestionResult = {
      success: true,
      recordsProcessed: 0,
      recordsSkipped: 0,
      errors: [],
      duplicates: 0,
    };

    try {
      // Validate restaurant exists
      const restaurant = await this.prisma.restaurant.findUnique({
        where: { id: batch.restaurantId },
      });

      if (!restaurant) {
        throw new Error(`Restaurant not found: ${batch.restaurantId}`);
      }

      // Get appropriate connector
      const connector = POSConnectorFactory.getConnector(batch.provider);
      
      // Process each record in the batch
      for (const rawData of batch.data) {
        try {
          // Validate and normalize the data
          if (!connector.validateData(rawData)) {
            result.recordsSkipped++;
            result.errors.push(`Invalid data format for record: ${JSON.stringify(rawData).substring(0, 100)}...`);
            continue;
          }

          const normalizedData = connector.normalizeData(rawData);
          
          // Check for duplicates
          const existingRecord = await this.checkForDuplicate(
            batch.restaurantId,
            normalizedData,
            rawData
          );

          if (existingRecord) {
            result.duplicates++;
            result.recordsSkipped++;
            continue;
          }

          // Store the normalized data
          await this.storePOSData(batch.restaurantId, normalizedData);
          result.recordsProcessed++;

        } catch (error) {
          result.errors.push(`Error processing record: ${error instanceof Error ? error.message : 'Unknown error'}`);
          result.recordsSkipped++;
          logger.error('Error processing POS record:', error);
        }
      }

      // Update POS integration last sync time
      await this.updateLastSync(batch.restaurantId, batch.provider);

    } catch (error) {
      result.success = false;
      result.errors.push(`Batch processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.error('POS batch processing failed:', error);
    }

    return result;
  }

  /**
   * Process real-time POS data (webhook or API)
   */
  async processRealTimeData(
    restaurantId: string,
    provider: POSProvider,
    data: any
  ): Promise<boolean> {
    try {
      const batch: POSDataBatch = {
        restaurantId,
        provider,
        data: [data],
      };

      const result = await this.processBatch(batch);
      return result.success && result.recordsProcessed > 0;
    } catch (error) {
      logger.error('Real-time POS data processing failed:', error);
      return false;
    }
  }

  /**
   * Store normalized POS data in the database
   */
  private async storePOSData(
    restaurantId: string,
    normalizedData: NormalizedPOSData
  ): Promise<void> {
    await this.prisma.pOSData.create({
      data: {
        restaurantId,
        timestamp: normalizedData.timestamp,
        orderItems: JSON.stringify(normalizedData.orderItems),
        totalAmount: normalizedData.totalAmount,
        customerCount: normalizedData.customerCount,
        paymentMethod: normalizedData.paymentMethod,
      },
    });
  }

  /**
   * Check for duplicate records to avoid reprocessing
   */
  private async checkForDuplicate(
    restaurantId: string,
    normalizedData: NormalizedPOSData,
    rawData: any
  ): Promise<boolean> {
    // Check by timestamp and total amount (basic duplicate detection)
    const existing = await this.prisma.pOSData.findFirst({
      where: {
        restaurantId,
        timestamp: normalizedData.timestamp,
        totalAmount: normalizedData.totalAmount,
        customerCount: normalizedData.customerCount,
      },
    });

    return existing !== null;
  }

  /**
   * Update the last sync timestamp for POS integration
   */
  private async updateLastSync(
    restaurantId: string,
    provider: POSProvider
  ): Promise<void> {
    try {
      await this.prisma.pOSIntegration.upsert({
        where: { restaurantId },
        update: {
          lastSync: new Date(),
          status: 'ACTIVE',
        },
        create: {
          restaurantId,
          provider,
          status: 'ACTIVE',
          lastSync: new Date(),
        },
      });
    } catch (error) {
      logger.error('Failed to update POS integration sync time:', error);
    }
  }

  /**
   * Get POS data for a restaurant within a date range
   */
  async getPOSData(
    restaurantId: string,
    startDate: Date,
    endDate: Date,
    limit: number = 1000
  ): Promise<any[]> {
    const records = await this.prisma.pOSData.findMany({
      where: {
        restaurantId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: limit,
    });

    return records.map((record: any) => ({
      ...record,
      orderItems: JSON.parse(record.orderItems),
    }));
  }

  /**
   * Get POS data statistics for a restaurant
   */
  async getPOSDataStats(restaurantId: string): Promise<{
    totalRecords: number;
    dateRange: { earliest: Date | null; latest: Date | null };
    totalRevenue: number;
    averageOrderValue: number;
  }> {
    const stats = await this.prisma.pOSData.aggregate({
      where: { restaurantId },
      _count: { id: true },
      _sum: { totalAmount: true },
      _avg: { totalAmount: true },
      _min: { timestamp: true },
      _max: { timestamp: true },
    });

    return {
      totalRecords: stats._count.id || 0,
      dateRange: {
        earliest: stats._min.timestamp,
        latest: stats._max.timestamp,
      },
      totalRevenue: stats._sum.totalAmount || 0,
      averageOrderValue: stats._avg.totalAmount || 0,
    };
  }

  /**
   * Validate POS data format before processing
   */
  validatePOSDataFormat(provider: POSProvider, data: any[]): {
    isValid: boolean;
    errors: string[];
    validRecords: number;
  } {
    const result = {
      isValid: true,
      errors: [] as string[],
      validRecords: 0,
    };

    try {
      const connector = POSConnectorFactory.getConnector(provider);
      
      for (let i = 0; i < data.length; i++) {
        if (connector.validateData(data[i])) {
          result.validRecords++;
        } else {
          result.errors.push(`Invalid record at index ${i}`);
        }
      }

      result.isValid = result.errors.length === 0;
    } catch (error) {
      result.isValid = false;
      result.errors.push(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return result;
  }
}