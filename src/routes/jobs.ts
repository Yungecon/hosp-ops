import { Router, Request, Response } from 'express';
import { jobQueueService } from '../services/job-queue';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

const router = Router();

/**
 * GET /api/jobs/status
 * Get job queue status and statistics
 */
router.get('/status', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = await jobQueueService.getQueueStats();
    
    res.json({
      success: true,
      data: {
        queues: stats,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error fetching job queue status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch job queue status',
    });
  }
});

/**
 * POST /api/jobs/cleanup
 * Manually trigger job cleanup
 */
router.post('/cleanup', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await jobQueueService.cleanupJobs();
    
    res.json({
      success: true,
      message: 'Job cleanup completed successfully',
    });
  } catch (error) {
    logger.error('Error during manual job cleanup:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cleanup jobs',
    });
  }
});

export default router;