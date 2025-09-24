import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';
import { POSIngestionService, POSDataBatch } from '../services/pos-ingestion';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => mockDeep<PrismaClient>()),
}));

describe('POSIngestionService', () => {
  let service: POSIngestionService;
  let prismaMock: DeepMockProxy<PrismaClient>;

  beforeEach(() => {
    prismaMock = mockDeep<PrismaClient>();
    service = new POSIngestionService(prismaMock as any);
    mockReset(prismaMock);
  });

  describe('processBatch', () => {
    const mockRestaurant = {
      id: 'restaurant_123',
      name: 'Test Restaurant',
      address: '123 Main St',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
      latitude: null,
      longitude: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const validSquareBatch: POSDataBatch = {
      restaurantId: 'restaurant_123',
      provider: 'square',
      data: [
        {
          id: 'order_1',
          created_at: '2023-01-01T12:00:00Z',
          total_money: { amount: 2500 },
          line_items: [
            {
              name: 'Burger',
              quantity: '1',
              base_price_money: { amount: 2500 },
              total_money: { amount: 2500 }
            }
          ],
          tenders: [{ type: 'CARD' }]
        }
      ]
    };

    beforeEach(() => {
      prismaMock.restaurant.findUnique.mockResolvedValue(mockRestaurant);
      prismaMock.pOSData.findFirst.mockResolvedValue(null); // No duplicates
      prismaMock.pOSData.create.mockResolvedValue({
        id: 'pos_data_1',
        restaurantId: 'restaurant_123',
        timestamp: new Date('2023-01-01T12:00:00Z'),
        orderItems: JSON.stringify([]),
        totalAmount: 25.00,
        customerCount: 1,
        paymentMethod: 'CARD',
        createdAt: new Date(),
      });
      prismaMock.pOSIntegration.upsert.mockResolvedValue({
        id: 'pos_integration_1',
        restaurantId: 'restaurant_123',
        provider: 'square',
        apiKey: null,
        webhookUrl: null,
        lastSync: new Date(),
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should successfully process valid batch data', async () => {
      const result = await service.processBatch(validSquareBatch);

      expect(result.success).toBe(true);
      expect(result.recordsProcessed).toBe(1);
      expect(result.recordsSkipped).toBe(0);
      expect(result.errors).toHaveLength(0);
      expect(result.duplicates).toBe(0);

      expect(prismaMock.restaurant.findUnique).toHaveBeenCalledWith({
        where: { id: 'restaurant_123' }
      });
      expect(prismaMock.pOSData.create).toHaveBeenCalledTimes(1);
      expect(prismaMock.pOSIntegration.upsert).toHaveBeenCalledTimes(1);
    });

    it('should handle restaurant not found', async () => {
      prismaMock.restaurant.findUnique.mockResolvedValue(null);

      const result = await service.processBatch(validSquareBatch);

      expect(result.success).toBe(false);
      expect(result.errors).toContain('Batch processing failed: Restaurant not found: restaurant_123');
    });

    it('should skip invalid data records', async () => {
      const batchWithInvalidData: POSDataBatch = {
        restaurantId: 'restaurant_123',
        provider: 'square',
        data: [
          { invalid: 'data' }, // Invalid Square data
          validSquareBatch.data[0] // Valid data
        ]
      };

      const result = await service.processBatch(batchWithInvalidData);

      expect(result.success).toBe(true);
      expect(result.recordsProcessed).toBe(1);
      expect(result.recordsSkipped).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('Invalid data format');
    });

    it('should detect and skip duplicate records', async () => {
      // Mock finding an existing record
      prismaMock.pOSData.findFirst.mockResolvedValue({
        id: 'existing_pos_data',
        restaurantId: 'restaurant_123',
        timestamp: new Date('2023-01-01T12:00:00Z'),
        orderItems: '[]',
        totalAmount: 25.00,
        customerCount: 1,
        paymentMethod: 'CARD',
        createdAt: new Date(),
      });

      const result = await service.processBatch(validSquareBatch);

      expect(result.success).toBe(true);
      expect(result.recordsProcessed).toBe(0);
      expect(result.recordsSkipped).toBe(1);
      expect(result.duplicates).toBe(1);
      expect(prismaMock.pOSData.create).not.toHaveBeenCalled();
    });

    it('should handle processing errors gracefully', async () => {
      prismaMock.pOSData.create.mockRejectedValue(new Error('Database error'));

      const result = await service.processBatch(validSquareBatch);

      expect(result.success).toBe(true);
      expect(result.recordsProcessed).toBe(0);
      expect(result.recordsSkipped).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('Database error');
    });
  });

  describe('processRealTimeData', () => {
    it('should process single real-time record successfully', async () => {
      prismaMock.restaurant.findUnique.mockResolvedValue({
        id: 'restaurant_123',
        name: 'Test Restaurant',
        address: '123 Main St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        latitude: null,
        longitude: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      prismaMock.pOSData.findFirst.mockResolvedValue(null);
      prismaMock.pOSData.create.mockResolvedValue({} as any);
      prismaMock.pOSIntegration.upsert.mockResolvedValue({} as any);

      const squareData = {
        id: 'order_1',
        created_at: '2023-01-01T12:00:00Z',
        total_money: { amount: 2500 },
        line_items: [
          {
            name: 'Burger',
            quantity: '1',
            base_price_money: { amount: 2500 },
            total_money: { amount: 2500 }
          }
        ]
      };

      const result = await service.processRealTimeData('restaurant_123', 'square', squareData);

      expect(result).toBe(true);
      expect(prismaMock.pOSData.create).toHaveBeenCalledTimes(1);
    });

    it('should return false for invalid real-time data', async () => {
      const result = await service.processRealTimeData('restaurant_123', 'square', { invalid: 'data' });

      expect(result).toBe(false);
    });
  });

  describe('getPOSData', () => {
    it('should retrieve POS data for date range', async () => {
      const mockPOSData = [
        {
          id: 'pos_1',
          restaurantId: 'restaurant_123',
          timestamp: new Date('2023-01-01T12:00:00Z'),
          orderItems: JSON.stringify([{ name: 'Burger', quantity: 1 }]),
          totalAmount: 25.00,
          customerCount: 1,
          paymentMethod: 'CARD',
          createdAt: new Date(),
        }
      ];

      prismaMock.pOSData.findMany.mockResolvedValue(mockPOSData);

      const startDate = new Date('2023-01-01');
      const endDate = new Date('2023-01-31');
      const result = await service.getPOSData('restaurant_123', startDate, endDate, 100);

      expect(result).toHaveLength(1);
      expect(result[0].orderItems).toEqual([{ name: 'Burger', quantity: 1 }]);
      expect(prismaMock.pOSData.findMany).toHaveBeenCalledWith({
        where: {
          restaurantId: 'restaurant_123',
          timestamp: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: {
          timestamp: 'desc',
        },
        take: 100,
      });
    });
  });

  describe('getPOSDataStats', () => {
    it('should return correct statistics', async () => {
      const mockStats = {
        _count: { id: 100 },
        _sum: { totalAmount: 2500.00 },
        _avg: { totalAmount: 25.00 },
        _min: { timestamp: new Date('2023-01-01') },
        _max: { timestamp: new Date('2023-01-31') },
      };

      prismaMock.pOSData.aggregate.mockResolvedValue(mockStats);

      const result = await service.getPOSDataStats('restaurant_123');

      expect(result.totalRecords).toBe(100);
      expect(result.totalRevenue).toBe(2500.00);
      expect(result.averageOrderValue).toBe(25.00);
      expect(result.dateRange.earliest).toEqual(new Date('2023-01-01'));
      expect(result.dateRange.latest).toEqual(new Date('2023-01-31'));
    });
  });

  describe('validatePOSDataFormat', () => {
    it('should validate correct data format', () => {
      const validData = [
        {
          id: 'order_1',
          created_at: '2023-01-01T12:00:00Z',
          total_money: { amount: 2500 },
          line_items: []
        }
      ];

      const result = service.validatePOSDataFormat('square', validData);

      expect(result.isValid).toBe(true);
      expect(result.validRecords).toBe(1);
      expect(result.errors).toHaveLength(0);
    });

    it('should identify invalid records', () => {
      const mixedData = [
        {
          id: 'order_1',
          created_at: '2023-01-01T12:00:00Z',
          total_money: { amount: 2500 },
          line_items: []
        },
        { invalid: 'data' }
      ];

      const result = service.validatePOSDataFormat('square', mixedData);

      expect(result.isValid).toBe(false);
      expect(result.validRecords).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('Invalid record at index 1');
    });

    it('should handle unsupported provider', () => {
      const result = service.validatePOSDataFormat('unsupported' as any, []);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('Validation failed');
    });
  });
});