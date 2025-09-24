import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';
import { ForecastingEngine } from '../services/forecasting-engine';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => mockDeep<PrismaClient>()),
}));

describe('ForecastingEngine', () => {
  let engine: ForecastingEngine;
  let prismaMock: DeepMockProxy<PrismaClient>;

  beforeEach(() => {
    prismaMock = mockDeep<PrismaClient>();
    engine = new ForecastingEngine(prismaMock as any);
    mockReset(prismaMock);
  });

  describe('generateDailyForecast', () => {
    const restaurantId = 'restaurant_123';
    const targetDate = new Date('2023-06-15'); // Thursday

    const mockHistoricalData = [
      {
        id: 'pos_1',
        restaurantId,
        timestamp: new Date('2023-06-08'), // Previous Thursday
        orderItems: JSON.stringify([
          { name: 'Burger', quantity: 5, unitPrice: 12.99, totalPrice: 64.95 },
          { name: 'Fries', quantity: 3, unitPrice: 4.99, totalPrice: 14.97 },
        ]),
        totalAmount: 79.92,
        customerCount: 8,
        paymentMethod: 'card',
        createdAt: new Date(),
      },
      {
        id: 'pos_2',
        restaurantId,
        timestamp: new Date('2023-06-01'), // Another Thursday
        orderItems: JSON.stringify([
          { name: 'Burger', quantity: 7, unitPrice: 12.99, totalPrice: 90.93 },
          { name: 'Pizza', quantity: 2, unitPrice: 15.99, totalPrice: 31.98 },
        ]),
        totalAmount: 122.91,
        customerCount: 12,
        paymentMethod: 'card',
        createdAt: new Date(),
      },
    ];

    const mockRecipes = [
      {
        id: 'recipe_1',
        restaurantId,
        name: 'Burger',
        ingredients: JSON.stringify([
          { name: 'Ground Beef', quantity: 0.25, unit: 'lb' },
          { name: 'Lettuce', quantity: 2, unit: 'leaves' },
          { name: 'Tomato', quantity: 1, unit: 'slice' },
        ]),
        costPerServing: 5.50,
        allergens: JSON.stringify(['gluten']),
        category: 'entree',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    beforeEach(() => {
      prismaMock.pOSData.findMany.mockResolvedValue(mockHistoricalData);
      prismaMock.recipe.findMany.mockResolvedValue(mockRecipes);
      prismaMock.dailyForecast.upsert.mockResolvedValue({
        id: 'forecast_1',
        restaurantId,
        date: targetDate,
        predictedCovers: 10,
        confidenceLevel: 0.7,
        topMovers: JSON.stringify([]),
        wasteAlerts: JSON.stringify([]),
        weatherImpact: null,
        eventImpact: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should generate forecast with sufficient historical data', async () => {
      const forecast = await engine.generateDailyForecast(restaurantId, targetDate);

      expect(forecast).toBeDefined();
      expect(forecast.restaurantId).toBe(restaurantId);
      expect(forecast.date).toEqual(targetDate);
      expect(forecast.predictedCovers).toBeGreaterThan(0);
      expect(forecast.confidenceLevel).toBeGreaterThan(0);
      expect(forecast.topMovers).toBeDefined();
      expect(forecast.wasteAlerts).toBeDefined();
      expect(forecast.reasoning).toBeDefined();
      expect(forecast.reasoning.length).toBeGreaterThan(0);

      expect(prismaMock.pOSData.findMany).toHaveBeenCalledWith({
        where: {
          restaurantId,
          timestamp: {
            gte: expect.any(Date),
            lte: expect.any(Date),
          },
        },
        orderBy: {
          timestamp: 'asc',
        },
      });

      expect(prismaMock.dailyForecast.upsert).toHaveBeenCalled();
    });

    it('should generate limited forecast with insufficient data', async () => {
      prismaMock.pOSData.findMany.mockResolvedValue([]);

      const forecast = await engine.generateDailyForecast(restaurantId, targetDate);

      expect(forecast.predictedCovers).toBe(0);
      expect(forecast.confidenceLevel).toBe(0.1);
      expect(forecast.topMovers).toHaveLength(0);
      expect(forecast.wasteAlerts).toHaveLength(0);
      expect(forecast.reasoning).toContain('Insufficient historical data for accurate prediction');
    });

    it('should predict top movers based on sales velocity', async () => {
      const forecast = await engine.generateDailyForecast(restaurantId, targetDate);

      expect(forecast.topMovers).toBeDefined();
      if (forecast.topMovers.length > 0) {
        const topMover = forecast.topMovers[0];
        expect(topMover).toHaveProperty('name');
        expect(topMover).toHaveProperty('predictedQuantity');
        expect(topMover).toHaveProperty('confidence');
        expect(topMover.predictedQuantity).toBeGreaterThan(0);
      }
    });

    it('should identify waste risks', async () => {
      const forecast = await engine.generateDailyForecast(restaurantId, targetDate);

      expect(forecast.wasteAlerts).toBeDefined();
      forecast.wasteAlerts.forEach(alert => {
        expect(alert).toHaveProperty('ingredient');
        expect(alert).toHaveProperty('severity');
        expect(alert).toHaveProperty('recommendation');
        expect(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).toContain(alert.severity);
      });
    });

    it('should calculate confidence level based on data availability', async () => {
      const forecast = await engine.generateDailyForecast(restaurantId, targetDate);

      expect(forecast.confidenceLevel).toBeGreaterThan(0);
      expect(forecast.confidenceLevel).toBeLessThanOrEqual(1);
    });

    it('should handle special dates (holidays)', async () => {
      const valentinesDay = new Date('2023-02-14');
      const forecast = await engine.generateDailyForecast(restaurantId, valentinesDay);

      expect(forecast).toBeDefined();
      // Valentine's Day should have higher predicted covers due to special date multiplier
      expect(forecast.reasoning.some(reason => 
        reason.includes('special date adjustment')
      )).toBeTruthy();
    });

    it('should handle database errors gracefully', async () => {
      prismaMock.pOSData.findMany.mockRejectedValue(new Error('Database connection failed'));

      await expect(engine.generateDailyForecast(restaurantId, targetDate))
        .rejects.toThrow('Failed to generate forecast');
    });
  });

  describe('getForecast', () => {
    const restaurantId = 'restaurant_123';
    const date = new Date('2023-06-15');

    it('should retrieve existing forecast', async () => {
      const mockForecast = {
        id: 'forecast_1',
        restaurantId,
        date,
        predictedCovers: 15,
        confidenceLevel: 0.8,
        topMovers: JSON.stringify([
          { name: 'Burger', predictedQuantity: 6, confidence: 0.7 }
        ]),
        wasteAlerts: JSON.stringify([]),
        weatherImpact: null,
        eventImpact: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.dailyForecast.findUnique.mockResolvedValue(mockForecast);

      const forecast = await engine.getForecast(restaurantId, date);

      expect(forecast).toBeDefined();
      expect(forecast?.restaurantId).toBe(restaurantId);
      expect(forecast?.date).toEqual(date);
      expect(forecast?.predictedCovers).toBe(15);
      expect(forecast?.confidenceLevel).toBe(0.8);
      expect(forecast?.topMovers).toHaveLength(1);
      expect(forecast?.topMovers[0].name).toBe('Burger');
    });

    it('should return null for non-existent forecast', async () => {
      prismaMock.dailyForecast.findUnique.mockResolvedValue(null);

      const forecast = await engine.getForecast(restaurantId, date);

      expect(forecast).toBeNull();
    });
  });

  describe('updateForecastModel', () => {
    const restaurantId = 'restaurant_123';
    const actualData = {
      date: new Date('2023-06-15'),
      covers: 18,
      revenue: 450.75,
      topItems: [
        { name: 'Burger', quantity: 8 },
        { name: 'Pizza', quantity: 5 },
      ],
    };

    it('should update forecast model with actual data', async () => {
      await expect(engine.updateForecastModel(restaurantId, actualData))
        .resolves.not.toThrow();

      // In the current implementation, this just logs the data
      // In a full ML implementation, this would update model weights
    });
  });

  describe('Day-of-week patterns', () => {
    const restaurantId = 'restaurant_123';

    it('should handle different days of week correctly', async () => {
      const mockData = [
        {
          id: 'pos_1',
          restaurantId,
          timestamp: new Date('2023-06-12'), // Monday
          orderItems: JSON.stringify([{ name: 'Coffee', quantity: 10 }]),
          totalAmount: 50.00,
          customerCount: 15,
          paymentMethod: 'card',
          createdAt: new Date(),
        },
        {
          id: 'pos_2',
          restaurantId,
          timestamp: new Date('2023-06-17'), // Saturday
          orderItems: JSON.stringify([{ name: 'Brunch Special', quantity: 8 }]),
          totalAmount: 120.00,
          customerCount: 25,
          paymentMethod: 'card',
          createdAt: new Date(),
        },
      ];

      prismaMock.pOSData.findMany.mockResolvedValue(mockData);
      prismaMock.recipe.findMany.mockResolvedValue([]);
      prismaMock.dailyForecast.upsert.mockResolvedValue({} as any);

      // Test Monday forecast
      const mondayForecast = await engine.generateDailyForecast(
        restaurantId, 
        new Date('2023-06-19') // Monday
      );

      // Test Saturday forecast
      const saturdayForecast = await engine.generateDailyForecast(
        restaurantId, 
        new Date('2023-06-24') // Saturday
      );

      expect(mondayForecast).toBeDefined();
      expect(saturdayForecast).toBeDefined();
      
      // Saturday should typically have higher predicted covers than Monday
      // (based on the mock data pattern)
      expect(saturdayForecast.predictedCovers).toBeGreaterThan(mondayForecast.predictedCovers);
    });
  });

  describe('Seasonal adjustments', () => {
    const restaurantId = 'restaurant_123';

    it('should apply seasonal multipliers correctly', async () => {
      const summerData = Array.from({ length: 10 }, (_, i) => ({
        id: `pos_${i}`,
        restaurantId,
        timestamp: new Date(`2023-07-${i + 1}`), // July data
        orderItems: JSON.stringify([{ name: 'Ice Cream', quantity: 15 }]),
        totalAmount: 75.00,
        customerCount: 20,
        paymentMethod: 'card',
        createdAt: new Date(),
      }));

      const winterData = Array.from({ length: 10 }, (_, i) => ({
        id: `pos_winter_${i}`,
        restaurantId,
        timestamp: new Date(`2023-01-${i + 1}`), // January data
        orderItems: JSON.stringify([{ name: 'Hot Soup', quantity: 8 }]),
        totalAmount: 40.00,
        customerCount: 12,
        paymentMethod: 'card',
        createdAt: new Date(),
      }));

      prismaMock.pOSData.findMany.mockResolvedValue([...summerData, ...winterData]);
      prismaMock.recipe.findMany.mockResolvedValue([]);
      prismaMock.dailyForecast.upsert.mockResolvedValue({} as any);

      // Test summer forecast
      const summerForecast = await engine.generateDailyForecast(
        restaurantId, 
        new Date('2023-07-15')
      );

      // Test winter forecast
      const winterForecast = await engine.generateDailyForecast(
        restaurantId, 
        new Date('2023-01-15')
      );

      expect(summerForecast).toBeDefined();
      expect(winterForecast).toBeDefined();
      
      // Summer should have higher predicted covers due to seasonal patterns
      expect(summerForecast.predictedCovers).toBeGreaterThan(winterForecast.predictedCovers);
    });
  });

  describe('Edge cases', () => {
    const restaurantId = 'restaurant_123';

    it('should handle empty order items gracefully', async () => {
      const mockData = [{
        id: 'pos_1',
        restaurantId,
        timestamp: new Date('2023-06-15'),
        orderItems: JSON.stringify([]),
        totalAmount: 0,
        customerCount: 0,
        paymentMethod: 'card',
        createdAt: new Date(),
      }];

      prismaMock.pOSData.findMany.mockResolvedValue(mockData);
      prismaMock.recipe.findMany.mockResolvedValue([]);
      prismaMock.dailyForecast.upsert.mockResolvedValue({} as any);

      const forecast = await engine.generateDailyForecast(restaurantId, new Date('2023-06-22'));

      expect(forecast).toBeDefined();
      expect(forecast.topMovers).toHaveLength(0);
    });

    it('should handle malformed JSON in historical data', async () => {
      const mockData = [{
        id: 'pos_1',
        restaurantId,
        timestamp: new Date('2023-06-15'),
        orderItems: 'invalid json',
        totalAmount: 50,
        customerCount: 5,
        paymentMethod: 'card',
        createdAt: new Date(),
      }];

      prismaMock.pOSData.findMany.mockResolvedValue(mockData);

      await expect(engine.generateDailyForecast(restaurantId, new Date('2023-06-22')))
        .rejects.toThrow();
    });

    it('should handle future dates correctly', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);

      prismaMock.pOSData.findMany.mockResolvedValue([]);
      prismaMock.recipe.findMany.mockResolvedValue([]);
      prismaMock.dailyForecast.upsert.mockResolvedValue({} as any);

      const forecast = await engine.generateDailyForecast(restaurantId, futureDate);

      expect(forecast).toBeDefined();
      expect(forecast.date).toEqual(futureDate);
    });
  });
});