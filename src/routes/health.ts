import { Router, Request, Response } from 'express';
import { pool } from '../config/database';
import { redisClient } from '../config/redis';
import { ApiResponse } from '../types';
import { logger } from '../utils/logger';

const router = Router();

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  services: {
    database: 'connected' | 'disconnected' | 'error';
    redis: 'connected' | 'disconnected' | 'error';
  };
  uptime: number;
}

router.get('/', async (req: Request, res: Response) => {
  const healthStatus: HealthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      database: 'disconnected',
      redis: 'disconnected',
    },
    uptime: process.uptime(),
  };

  // Check database connection
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    healthStatus.services.database = 'connected';
  } catch (error) {
    logger.error('Health check - Database error:', error);
    healthStatus.services.database = 'error';
    healthStatus.status = 'unhealthy';
  }

  // Check Redis connection
  try {
    if (redisClient.isOpen) {
      await redisClient.ping();
      healthStatus.services.redis = 'connected';
    } else {
      healthStatus.services.redis = 'disconnected';
      healthStatus.status = 'unhealthy';
    }
  } catch (error) {
    logger.error('Health check - Redis error:', error);
    healthStatus.services.redis = 'error';
    healthStatus.status = 'unhealthy';
  }

  const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
  
  const response: ApiResponse<HealthStatus> = {
    success: healthStatus.status === 'healthy',
    data: healthStatus,
  };

  res.status(statusCode).json(response);
});

export default router;