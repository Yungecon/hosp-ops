import { Router, Request, Response } from 'express';
import multer from 'multer';
import csv from 'csv-parser';
import { Readable } from 'stream';
import { PrismaClient } from '@prisma/client';
import { POSIngestionService, POSDataBatch } from '../services/pos-ingestion';
import { POSProvider, POSConnectorFactory } from '../services/pos-connector';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types';

const router = Router();
const prisma = new PrismaClient();
const posIngestionService = new POSIngestionService(prisma);

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['text/csv', 'application/json', 'text/plain'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV and JSON files are allowed.'));
    }
  },
});

/**
 * GET /api/pos/providers
 * Get list of supported POS providers
 */
router.get('/providers', (req: Request, res: Response) => {
  try {
    const providers = POSConnectorFactory.getSupportedProviders();
    const response: ApiResponse = {
      success: true,
      data: providers.map(provider => ({
        id: provider,
        name: provider.charAt(0).toUpperCase() + provider.slice(1),
        supported: true,
      })),
    };
    res.json(response);
  } catch (error) {
    logger.error('Error fetching POS providers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch POS providers',
    });
  }
});

/**
 * POST /api/pos/upload
 * Upload POS data file (CSV or JSON)
 */
router.post('/upload', 
  authenticateToken,
  upload.single('file'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded',
        });
      }

      const { provider } = req.body;
      const restaurantId = req.user?.restaurantId;

      if (!restaurantId) {
        return res.status(400).json({
          success: false,
          error: 'Restaurant ID not found',
        });
      }

      if (!provider || !POSConnectorFactory.getSupportedProviders().includes(provider)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or missing POS provider',
        });
      }

      // Parse file based on type
      let data: any[] = [];
      
      if (req.file.mimetype === 'text/csv') {
        data = await parseCSVFile(req.file.buffer);
      } else if (req.file.mimetype === 'application/json') {
        data = JSON.parse(req.file.buffer.toString());
        if (!Array.isArray(data)) {
          data = [data];
        }
      }

      // Validate data format
      const validation = posIngestionService.validatePOSDataFormat(provider as POSProvider, data);
      
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Invalid data format',
          details: validation.errors,
        });
      }

      // Process the data
      const batch: POSDataBatch = {
        restaurantId,
        provider: provider as POSProvider,
        data,
        uploadId: `upload_${Date.now()}`,
      };

      const result = await posIngestionService.processBatch(batch);

      const response: ApiResponse = {
        success: result.success,
        data: {
          recordsProcessed: result.recordsProcessed,
          recordsSkipped: result.recordsSkipped,
          duplicates: result.duplicates,
          errors: result.errors,
        },
        message: `Successfully processed ${result.recordsProcessed} records`,
      };

      res.status(result.success ? 200 : 400).json(response);
      return;

    } catch (error) {
      logger.error('POS file upload error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process uploaded file',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
      return;
    }
  }
);

/**
 * POST /api/pos/webhook/:provider
 * Webhook endpoint for real-time POS data
 */
router.post('/webhook/:provider',
  async (req: Request, res: Response) => {
    try {
      const { provider } = req.params;
      const { restaurantId } = req.query;

      if (!restaurantId || typeof restaurantId !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Restaurant ID is required',
        });
      }

      if (!POSConnectorFactory.getSupportedProviders().includes(provider as POSProvider)) {
        return res.status(400).json({
          success: false,
          error: 'Unsupported POS provider',
        });
      }

      // Process real-time data
      const success = await posIngestionService.processRealTimeData(
        restaurantId,
        provider as POSProvider,
        req.body
      );

      if (success) {
        res.json({
          success: true,
          message: 'Data processed successfully',
        });
        return;
      } else {
        res.status(400).json({
          success: false,
          error: 'Failed to process POS data',
        });
        return;
      }

    } catch (error) {
      logger.error('POS webhook error:', error);
      res.status(500).json({
        success: false,
        error: 'Webhook processing failed',
      });
      return;
    }
  }
);

/**
 * GET /api/pos/data
 * Get POS data for a restaurant
 */
router.get('/data',
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const restaurantId = req.user?.restaurantId;
      const { startDate, endDate, limit } = req.query;

      if (!restaurantId) {
        return res.status(400).json({
          success: false,
          error: 'Restaurant ID not found',
        });
      }

      const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
      const end = endDate ? new Date(endDate as string) : new Date();
      const recordLimit = limit ? parseInt(limit as string) : 1000;

      const data = await posIngestionService.getPOSData(
        restaurantId,
        start,
        end,
        recordLimit
      );

      res.json({
        success: true,
        data,
        pagination: {
          total: data.length,
          limit: recordLimit,
          startDate: start,
          endDate: end,
        },
      });
      return;

    } catch (error) {
      logger.error('Error fetching POS data:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch POS data',
      });
      return;
    }
  }
);

/**
 * GET /api/pos/stats
 * Get POS data statistics for a restaurant
 */
router.get('/stats',
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const restaurantId = req.user?.restaurantId;

      if (!restaurantId) {
        return res.status(400).json({
          success: false,
          error: 'Restaurant ID not found',
        });
      }

      const stats = await posIngestionService.getPOSDataStats(restaurantId);

      res.json({
        success: true,
        data: stats,
      });
      return;

    } catch (error) {
      logger.error('Error fetching POS stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch POS statistics',
      });
      return;
    }
  }
);

/**
 * POST /api/pos/validate
 * Validate POS data format without processing
 */
router.post('/validate',
  authenticateToken,
  upload.single('file'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded',
        });
      }

      const { provider } = req.body;

      if (!provider || !POSConnectorFactory.getSupportedProviders().includes(provider)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or missing POS provider',
        });
      }

      // Parse file
      let data: any[] = [];
      
      if (req.file.mimetype === 'text/csv') {
        data = await parseCSVFile(req.file.buffer);
      } else if (req.file.mimetype === 'application/json') {
        data = JSON.parse(req.file.buffer.toString());
        if (!Array.isArray(data)) {
          data = [data];
        }
      }

      // Validate format
      const validation = posIngestionService.validatePOSDataFormat(provider as POSProvider, data);

      res.json({
        success: validation.isValid,
        data: {
          totalRecords: data.length,
          validRecords: validation.validRecords,
          invalidRecords: data.length - validation.validRecords,
          errors: validation.errors,
        },
      });
      return;

    } catch (error) {
      logger.error('POS validation error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to validate POS data',
      });
      return;
    }
  }
);

// Helper function to parse CSV files
async function parseCSVFile(buffer: Buffer): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const results: any[] = [];
    const stream = Readable.from(buffer.toString());
    
    stream
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

export default router;