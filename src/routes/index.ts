import { Router } from 'express';
import healthRoutes from './health';
import authRoutes from './auth';
import restaurantRoutes from './restaurants';
import posRoutes from './pos';
import jobRoutes from './jobs';
import forecastRoutes from './forecasts';

const router = Router();

// Mount route modules
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/pos', posRoutes);
router.use('/jobs', jobRoutes);
router.use('/forecasts', forecastRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'IOT (Independent Operator Toolkit) API',
    version: process.env.API_VERSION || 'v1',
    timestamp: new Date().toISOString(),
  });
});

export default router;