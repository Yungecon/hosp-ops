import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset } from 'jest-mock-extended';
import app from '../app';
import jwt from 'jsonwebtoken';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => mockDeep<PrismaClient>()),
}));

// Mock the forecasting engine
jest.mock('../services/forecasting-engine', () => ({
  ForecastingEngine: jest.fn().mockImplementation(() => ({
    generateDailyForecast: jest.fn(),
    getForecast: jest.fn(),
    updateForecastModel: jest.fn(),
  })),
}));

describe('Forecast Routes', () => {
  let token: string;
  const restaurantId = 'restaurant_123';
  const userId = 'user_123';

  beforeEach(() => {
    mockReset(mockDeep<PrismaClient>());
    
    // Generate test JWT token
    token = jwt.sign(
      {
        id: userId,
        email: 'test@example.com',
        restaurantId,
        role: 'owner',
      },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '1h' }
    );
  });

  describe('POST /api/v1/forecasts/generate', () => {
    const mockForecast = {
      restaurantId,
      date: new Date('2023-06-15'),
      predictedCovers: 25,
      confidenceLevel: 0.8,
      topMovers: [
        { name: 'Burger', predictedQuantity: 8, confidence: 0.7 }
      ],
      wasteAlerts: [],
      reasoning: ['Base prediction for Thursday: 25 covers'],
    };

    it('should generate forecast successfully', async () => {
      const { ForecastingEngine } = require('../services/forecasting-engine');
      const mockEngine = new ForecastingEngine();
      mockEngine.generateDailyForecast.mockResolvedValue(mockForecast);

      const response = await request(app)
        .post('/api/v1/forecasts/generate')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: '2023-06-15' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.predictedCovers).toBe(25);
      expect(response.body.data.confidenceLevel).toBe(0.8);
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/v1/forecasts/generate')
        .send({ date: '2023-06-15' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should require date parameter', async () => {
      const response = await request(app)
        .post('/api/v1/forecasts/generate')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Date is required');
    });

    it('should validate date format', async () => {
      const response = await request(app)
        .post('/api/v1/forecasts/generate')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: 'invalid-date' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid date format');
    });

    it('should reject dates too far in the past', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 5);

      const response = await request(app)
        .post('/api/v1/forecasts/generate')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: pastDate.toISOString() });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Cannot generate forecasts for dates more than 1 day in the past');
    });

    it('should handle forecast generation errors', async () => {
      const { ForecastingEngine } = require('../services/forecasting-engine');
      const mockEngine = new ForecastingEngine();
      mockEngine.generateDailyForecast.mockRejectedValue(new Error('Forecast generation failed'));

      const response = await request(app)
        .post('/api/v1/forecasts/generate')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: '2023-06-15' });

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Failed to generate forecast');
    });
  });

  describe('GET /api/v1/forecasts/:date', () => {
    const mockForecast = {
      restaurantId,
      date: new Date('2023-06-15'),
      predictedCovers: 25,
      confidenceLevel: 0.8,
      topMovers: [],
      wasteAlerts: [],
      reasoning: [],
    };

    it('should retrieve existing forecast', async () => {
      const { ForecastingEngine } = require('../services/forecasting-engine');
      const mockEngine = new ForecastingEngine();
      mockEngine.getForecast.mockResolvedValue(mockForecast);

      const response = await request(app)
        .get('/api/v1/forecasts/2023-06-15')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.predictedCovers).toBe(25);
    });

    it('should return 404 for non-existent forecast', async () => {
      const { ForecastingEngine } = require('../services/forecasting-engine');
      const mockEngine = new ForecastingEngine();
      mockEngine.getForecast.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/v1/forecasts/2023-06-15')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Forecast not found');
    });

    it('should validate date parameter', async () => {
      const response = await request(app)
        .get('/api/v1/forecasts/invalid-date')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid date format');
    });
  });

  describe('GET /api/v1/forecasts', () => {
    const mockForecasts = [
      {
        id: 'forecast_1',
        restaurantId,
        date: new Date('2023-06-15'),
        predictedCovers: 25,
        confidenceLevel: 0.8,
        topMovers: '[]',
        wasteAlerts: '[]',
        weatherImpact: null,
        eventImpact: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'forecast_2',
        restaurantId,
        date: new Date('2023-06-16'),
        predictedCovers: 30,
        confidenceLevel: 0.7,
        topMovers: '[]',
        wasteAlerts: '[]',
        weatherImpact: null,
        eventImpact: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    it('should retrieve forecasts for date range', async () => {
      const prismaMock = mockDeep<PrismaClient>();
      prismaMock.dailyForecast.findMany.mockResolvedValue(mockForecasts);

      const response = await request(app)
        .get('/api/v1/forecasts')
        .query({
          startDate: '2023-06-15',
          endDate: '2023-06-16',
        })
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination).toBeDefined();
    });

    it('should use default date range when not provided', async () => {
      const prismaMock = mockDeep<PrismaClient>();
      prismaMock.dailyForecast.findMany.mockResolvedValue([]);

      const response = await request(app)
        .get('/api/v1/forecasts')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should validate date format in query parameters', async () => {
      const response = await request(app)
        .get('/api/v1/forecasts')
        .query({
          startDate: 'invalid-date',
          endDate: '2023-06-16',
        })
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid date format');
    });
  });

  describe('POST /api/v1/forecasts/batch-generate', () => {
    const mockForecasts = [
      {
        restaurantId,
        date: new Date('2023-06-15'),
        predictedCovers: 25,
        confidenceLevel: 0.8,
        topMovers: [],
        wasteAlerts: [],
        reasoning: [],
      },
      {
        restaurantId,
        date: new Date('2023-06-16'),
        predictedCovers: 30,
        confidenceLevel: 0.7,
        topMovers: [],
        wasteAlerts: [],
        reasoning: [],
      },
    ];

    it('should generate batch forecasts successfully', async () => {
      const { ForecastingEngine } = require('../services/forecasting-engine');
      const mockEngine = new ForecastingEngine();
      mockEngine.generateDailyForecast
        .mockResolvedValueOnce(mockForecasts[0])
        .mockResolvedValueOnce(mockForecasts[1]);

      const response = await request(app)
        .post('/api/v1/forecasts/batch-generate')
        .set('Authorization', `Bearer ${token}`)
        .send({
          startDate: '2023-06-15',
          endDate: '2023-06-16',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.forecasts).toHaveLength(2);
      expect(response.body.data.summary.successful).toBe(2);
      expect(response.body.data.summary.failed).toBe(0);
    });

    it('should require start and end dates', async () => {
      const response = await request(app)
        .post('/api/v1/forecasts/batch-generate')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Start date and end date are required');
    });

    it('should validate date range', async () => {
      const response = await request(app)
        .post('/api/v1/forecasts/batch-generate')
        .set('Authorization', `Bearer ${token}`)
        .send({
          startDate: '2023-06-16',
          endDate: '2023-06-15', // End before start
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('End date must be after start date');
    });

    it('should limit date range to 30 days', async () => {
      const startDate = new Date('2023-06-01');
      const endDate = new Date('2023-07-15'); // More than 30 days

      const response = await request(app)
        .post('/api/v1/forecasts/batch-generate')
        .set('Authorization', `Bearer ${token}`)
        .send({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Date range cannot exceed 30 days');
    });

    it('should handle partial failures in batch generation', async () => {
      const { ForecastingEngine } = require('../services/forecasting-engine');
      const mockEngine = new ForecastingEngine();
      mockEngine.generateDailyForecast
        .mockResolvedValueOnce(mockForecasts[0])
        .mockRejectedValueOnce(new Error('Generation failed'));

      const response = await request(app)
        .post('/api/v1/forecasts/batch-generate')
        .set('Authorization', `Bearer ${token}`)
        .send({
          startDate: '2023-06-15',
          endDate: '2023-06-16',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(false); // Partial failure
      expect(response.body.data.forecasts).toHaveLength(1);
      expect(response.body.data.errors).toHaveLength(1);
      expect(response.body.data.summary.successful).toBe(1);
      expect(response.body.data.summary.failed).toBe(1);
    });
  });

  describe('POST /api/v1/forecasts/update-model', () => {
    it('should update forecast model successfully', async () => {
      const { ForecastingEngine } = require('../services/forecasting-engine');
      const mockEngine = new ForecastingEngine();
      mockEngine.updateForecastModel.mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/v1/forecasts/update-model')
        .set('Authorization', `Bearer ${token}`)
        .send({
          date: '2023-06-15',
          actualCovers: 28,
          actualRevenue: 560.50,
          actualTopItems: [
            { name: 'Burger', quantity: 10 },
            { name: 'Pizza', quantity: 6 },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('updated successfully');
    });

    it('should require date and actual covers', async () => {
      const response = await request(app)
        .post('/api/v1/forecasts/update-model')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Date and actual covers are required');
    });
  });

  describe('GET /api/v1/forecasts/analytics/accuracy', () => {
    const mockForecasts = [
      {
        id: 'forecast_1',
        restaurantId,
        date: new Date('2023-06-15'),
        predictedCovers: 25,
        confidenceLevel: 0.8,
        topMovers: '[]',
        wasteAlerts: '[]',
        weatherImpact: null,
        eventImpact: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const mockPOSData = [
      {
        id: 'pos_1',
        restaurantId,
        timestamp: new Date('2023-06-15T12:00:00Z'),
        orderItems: '[]',
        totalAmount: 500.00,
        customerCount: 20,
        paymentMethod: 'card',
        createdAt: new Date(),
      },
    ];

    it('should calculate forecast accuracy', async () => {
      const prismaMock = mockDeep<PrismaClient>();
      prismaMock.dailyForecast.findMany.mockResolvedValue(mockForecasts);
      prismaMock.pOSData.findMany.mockResolvedValue(mockPOSData);

      const response = await request(app)
        .get('/api/v1/forecasts/analytics/accuracy')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('averageAccuracy');
      expect(response.body.data).toHaveProperty('totalForecasts');
      expect(response.body.data).toHaveProperty('forecastsWithActuals');
      expect(response.body.data).toHaveProperty('accuracyMetrics');
    });

    it('should handle custom lookback period', async () => {
      const prismaMock = mockDeep<PrismaClient>();
      prismaMock.dailyForecast.findMany.mockResolvedValue([]);
      prismaMock.pOSData.findMany.mockResolvedValue([]);

      const response = await request(app)
        .get('/api/v1/forecasts/analytics/accuracy')
        .query({ days: '7' })
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});