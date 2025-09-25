import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ForecastingEngine } from '../services/forecasting-engine';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types';

const router = Router();
const prisma = new PrismaClient();
const forecastingEngine = new ForecastingEngine(prisma);

/**
 * POST /api/forecasts/generate
 * Generate a forecast for a specific date
 */
router.post('/generate',
    authenticateToken,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const restaurantId = req.user?.restaurantId;
            const { date } = req.body;

            if (!restaurantId) {
                return res.status(400).json({
                    success: false,
                    error: 'Restaurant ID not found',
                });
            }

            if (!date) {
                return res.status(400).json({
                    success: false,
                    error: 'Date is required',
                });
            }

            const forecastDate = new Date(date);
            if (isNaN(forecastDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid date format',
                });
            }

            // Check if date is in the past (more than 1 day ago)
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(0, 0, 0, 0);

            if (forecastDate < yesterday) {
                return res.status(400).json({
                    success: false,
                    error: 'Cannot generate forecasts for dates more than 1 day in the past',
                });
            }

            const forecast = await forecastingEngine.generateDailyForecast(restaurantId, forecastDate);

            const response: ApiResponse = {
                success: true,
                data: forecast,
                message: 'Forecast generated successfully',
            };

            res.json(response);
            return;

        } catch (error) {
            logger.error('Error generating forecast:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to generate forecast',
                details: error instanceof Error ? error.message : 'Unknown error',
            });
            return;
        }
    }
);

/**
 * GET /api/forecasts/:date
 * Get existing forecast for a specific date
 */
router.get('/:date',
    authenticateToken,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const restaurantId = req.user?.restaurantId;
            const { date } = req.params;

            if (!restaurantId) {
                return res.status(400).json({
                    success: false,
                    error: 'Restaurant ID not found',
                });
            }

            const forecastDate = new Date(date);
            if (isNaN(forecastDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid date format',
                });
            }

            const forecast = await forecastingEngine.getForecast(restaurantId, forecastDate);

            if (!forecast) {
                return res.status(404).json({
                    success: false,
                    error: 'Forecast not found for the specified date',
                });
            }

            const response: ApiResponse = {
                success: true,
                data: forecast,
            };

            res.json(response);
            return;

        } catch (error) {
            logger.error('Error fetching forecast:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch forecast',
            });
            return;
        }
    }
);

/**
 * GET /api/forecasts
 * Get forecasts for a date range
 */
router.get('/',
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

            const start = startDate ? new Date(startDate as string) : new Date();
            const end = endDate ? new Date(endDate as string) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
            const recordLimit = limit ? parseInt(limit as string) : 30;

            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid date format',
                });
            }

            const forecasts = await prisma.dailyForecast.findMany({
                where: {
                    restaurantId,
                    date: {
                        gte: start,
                        lte: end,
                    },
                },
                orderBy: {
                    date: 'asc',
                },
                take: recordLimit,
            });

            const formattedForecasts = forecasts.map(forecast => ({
                restaurantId: forecast.restaurantId,
                date: forecast.date,
                predictedCovers: forecast.predictedCovers,
                confidenceLevel: forecast.confidenceLevel,
                topMovers: JSON.parse(forecast.topMovers),
                wasteAlerts: JSON.parse(forecast.wasteAlerts),
                weatherImpact: forecast.weatherImpact ? JSON.parse(forecast.weatherImpact) : null,
                eventImpact: forecast.eventImpact ? JSON.parse(forecast.eventImpact) : null,
                createdAt: forecast.createdAt,
                updatedAt: forecast.updatedAt,
            }));

            const response = {
                success: true,
                data: formattedForecasts,
                pagination: {
                    total: formattedForecasts.length,
                    limit: recordLimit,
                    startDate: start,
                    endDate: end,
                },
            };

            res.json(response);
            return;

        } catch (error) {
            logger.error('Error fetching forecasts:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch forecasts',
            });
            return;
        }
    }
);

/**
 * POST /api/forecasts/batch-generate
 * Generate forecasts for multiple dates
 */
router.post('/batch-generate',
    authenticateToken,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const restaurantId = req.user?.restaurantId;
            const { startDate, endDate } = req.body;

            if (!restaurantId) {
                return res.status(400).json({
                    success: false,
                    error: 'Restaurant ID not found',
                });
            }

            if (!startDate || !endDate) {
                return res.status(400).json({
                    success: false,
                    error: 'Start date and end date are required',
                });
            }

            const start = new Date(startDate);
            const end = new Date(endDate);

            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid date format',
                });
            }

            if (end <= start) {
                return res.status(400).json({
                    success: false,
                    error: 'End date must be after start date',
                });
            }

            // Limit to 30 days to prevent excessive processing
            const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
            if (daysDiff > 30) {
                return res.status(400).json({
                    success: false,
                    error: 'Date range cannot exceed 30 days',
                });
            }

            const forecasts = [];
            const errors = [];
            const currentDate = new Date(start);

            while (currentDate <= end) {
                try {
                    const forecast = await forecastingEngine.generateDailyForecast(restaurantId, new Date(currentDate));
                    forecasts.push(forecast);
                } catch (error) {
                    errors.push({
                        date: new Date(currentDate),
                        error: error instanceof Error ? error.message : 'Unknown error',
                    });
                }
                currentDate.setDate(currentDate.getDate() + 1);
            }

            const response: ApiResponse = {
                success: errors.length === 0,
                data: {
                    forecasts,
                    errors,
                    summary: {
                        totalRequested: daysDiff,
                        successful: forecasts.length,
                        failed: errors.length,
                    },
                },
                message: `Generated ${forecasts.length} forecasts${errors.length > 0 ? ` with ${errors.length} errors` : ''}`,
            };

            res.json(response);
            return;

        } catch (error) {
            logger.error('Error generating batch forecasts:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to generate batch forecasts',
            });
            return;
        }
    }
);

/**
 * POST /api/forecasts/update-model
 * Update forecast model with actual sales data
 */
router.post('/update-model',
    authenticateToken,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const restaurantId = req.user?.restaurantId;
            const { date, actualCovers, actualRevenue, actualTopItems } = req.body;

            if (!restaurantId) {
                return res.status(400).json({
                    success: false,
                    error: 'Restaurant ID not found',
                });
            }

            if (!date || actualCovers === undefined) {
                return res.status(400).json({
                    success: false,
                    error: 'Date and actual covers are required',
                });
            }

            const actualData = {
                date: new Date(date),
                covers: actualCovers,
                revenue: actualRevenue,
                topItems: actualTopItems,
            };

            await forecastingEngine.updateForecastModel(restaurantId, actualData);

            const response: ApiResponse = {
                success: true,
                message: 'Forecast model updated successfully',
            };

            res.json(response);
            return;

        } catch (error) {
            logger.error('Error updating forecast model:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to update forecast model',
            });
            return;
        }
    }
);

/**
 * GET /api/forecasts/analytics/accuracy
 * Get forecast accuracy analytics
 */
router.get('/analytics/accuracy',
    authenticateToken,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const restaurantId = req.user?.restaurantId;
            const { days } = req.query;

            if (!restaurantId) {
                return res.status(400).json({
                    success: false,
                    error: 'Restaurant ID not found',
                });
            }

            const lookbackDays = days ? parseInt(days as string) : 30;
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - lookbackDays);

            // Get forecasts and actual POS data for comparison
            const forecasts = await prisma.dailyForecast.findMany({
                where: {
                    restaurantId,
                    date: {
                        gte: startDate,
                        lt: new Date(),
                    },
                },
            });

            const posData = await prisma.pOSData.findMany({
                where: {
                    restaurantId,
                    timestamp: {
                        gte: startDate,
                        lt: new Date(),
                    },
                },
            });

            // Group POS data by date
            const actualDataByDate: { [date: string]: { covers: number; revenue: number } } = {};
            posData.forEach(record => {
                const dateKey = record.timestamp.toISOString().split('T')[0];
                if (!actualDataByDate[dateKey]) {
                    actualDataByDate[dateKey] = { covers: 0, revenue: 0 };
                }
                actualDataByDate[dateKey].covers += record.customerCount;
                actualDataByDate[dateKey].revenue += record.totalAmount;
            });

            // Calculate accuracy metrics
            const accuracyMetrics = forecasts.map(forecast => {
                const dateKey = forecast.date.toISOString().split('T')[0];
                const actual = actualDataByDate[dateKey];

                if (!actual) {
                    return null;
                }

                const coverAccuracy = actual.covers > 0
                    ? 1 - Math.abs(forecast.predictedCovers - actual.covers) / actual.covers
                    : 0;

                return {
                    date: forecast.date,
                    predictedCovers: forecast.predictedCovers,
                    actualCovers: actual.covers,
                    coverAccuracy: Math.max(0, coverAccuracy),
                    confidenceLevel: forecast.confidenceLevel,
                };
            }).filter(Boolean);

            const avgAccuracy = accuracyMetrics.length > 0
                ? accuracyMetrics.reduce((sum, metric) => sum + (metric?.coverAccuracy || 0), 0) / accuracyMetrics.length
                : 0;

            const response: ApiResponse = {
                success: true,
                data: {
                    averageAccuracy: avgAccuracy,
                    totalForecasts: forecasts.length,
                    forecastsWithActuals: accuracyMetrics.length,
                    accuracyMetrics,
                },
            };

            res.json(response);
            return;

        } catch (error) {
            logger.error('Error fetching forecast accuracy:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch forecast accuracy',
            });
            return;
        }
    }
);

export default router;