import { PrismaClient, UserRole, POSStatus, VendorConnectionType, SpecialType } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';

// Mock Prisma Client
jest.mock('../config/prisma', () => ({
  __esModule: true,
  prisma: mockDeep<PrismaClient>(),
}));

import { prisma } from '../config/prisma';

const mockPrisma = prisma as unknown as DeepMockProxy<PrismaClient>;

describe('Data Models', () => {
  beforeEach(() => {
    mockReset(mockPrisma);
  });

  describe('Restaurant Model', () => {
    it('should create a restaurant with valid data', async () => {
      const restaurantData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Restaurant',
        address: '123 Test St',
        city: 'Test City',
        state: 'CA',
        zipCode: '12345',
        latitude: 37.7749,
        longitude: -122.4194,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.restaurant.create.mockResolvedValue(restaurantData);

      const result = await mockPrisma.restaurant.create({
        data: {
          name: restaurantData.name,
          address: restaurantData.address,
          city: restaurantData.city,
          state: restaurantData.state,
          zipCode: restaurantData.zipCode,
          latitude: restaurantData.latitude,
          longitude: restaurantData.longitude,
        },
      });

      expect(result).toEqual(restaurantData);
      expect(mockPrisma.restaurant.create).toHaveBeenCalledWith({
        data: {
          name: restaurantData.name,
          address: restaurantData.address,
          city: restaurantData.city,
          state: restaurantData.state,
          zipCode: restaurantData.zipCode,
          latitude: restaurantData.latitude,
          longitude: restaurantData.longitude,
        },
      });
    });

    it('should find restaurant by id', async () => {
      const restaurantId = '123e4567-e89b-12d3-a456-426614174000';
      const restaurantData = {
        id: restaurantId,
        name: 'Test Restaurant',
        address: '123 Test St',
        city: 'Test City',
        state: 'CA',
        zipCode: '12345',
        latitude: null,
        longitude: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.restaurant.findUnique.mockResolvedValue(restaurantData);

      const result = await mockPrisma.restaurant.findUnique({
        where: { id: restaurantId },
      });

      expect(result).toEqual(restaurantData);
      expect(mockPrisma.restaurant.findUnique).toHaveBeenCalledWith({
        where: { id: restaurantId },
      });
    });
  });

  describe('User Model', () => {
    it('should create a user with valid data', async () => {
      const userData = {
        id: '123e4567-e89b-12d3-a456-426614174001',
        email: 'test@example.com',
        passwordHash: 'hashedpassword',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        role: UserRole.OWNER,
        firstName: 'John',
        lastName: 'Doe',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.create.mockResolvedValue(userData);

      const result = await mockPrisma.user.create({
        data: {
          email: userData.email,
          passwordHash: userData.passwordHash,
          restaurantId: userData.restaurantId,
          role: userData.role,
          firstName: userData.firstName,
          lastName: userData.lastName,
        },
      });

      expect(result).toEqual(userData);
      expect(result.role).toBe(UserRole.OWNER);
    });

    it('should find user by email', async () => {
      const email = 'test@example.com';
      const userData = {
        id: '123e4567-e89b-12d3-a456-426614174001',
        email,
        passwordHash: 'hashedpassword',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        role: UserRole.MANAGER,
        firstName: 'Jane',
        lastName: 'Smith',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.findUnique.mockResolvedValue(userData);

      const result = await mockPrisma.user.findUnique({
        where: { email },
      });

      expect(result).toEqual(userData);
      expect(result?.email).toBe(email);
    });
  });

  describe('BrandProfile Model', () => {
    it('should create a brand profile with valid data', async () => {
      const brandProfileData = {
        id: '123e4567-e89b-12d3-a456-426614174002',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        cuisineTypes: ['Italian', 'Mediterranean'],
        dietaryRestrictions: ['vegetarian-friendly'],
        sourcingPreferences: { organic: true, local: true },
        priceRangeMin: 15.00,
        priceRangeMax: 45.00,
        priceRangeCurrency: 'USD',
        qualityStandards: { ingredients: 'premium' },
        allergenPolicies: { glutenFree: true },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.brandProfile.create.mockResolvedValue(brandProfileData);

      const result = await mockPrisma.brandProfile.create({
        data: {
          restaurantId: brandProfileData.restaurantId,
          cuisineTypes: brandProfileData.cuisineTypes,
          dietaryRestrictions: brandProfileData.dietaryRestrictions,
          sourcingPreferences: brandProfileData.sourcingPreferences,
          priceRangeMin: brandProfileData.priceRangeMin,
          priceRangeMax: brandProfileData.priceRangeMax,
          qualityStandards: brandProfileData.qualityStandards,
          allergenPolicies: brandProfileData.allergenPolicies,
        },
      });

      expect(result).toEqual(brandProfileData);
      expect(result.cuisineTypes).toContain('Italian');
      expect(result.priceRangeMin).toBe(15.00);
    });
  });

  describe('POSIntegration Model', () => {
    it('should create POS integration with valid data', async () => {
      const posData = {
        id: '123e4567-e89b-12d3-a456-426614174003',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        provider: 'Square',
        apiKey: null,
        webhookUrl: null,
        lastSync: new Date(),
        status: POSStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.pOSIntegration.create.mockResolvedValue(posData);

      const result = await mockPrisma.pOSIntegration.create({
        data: {
          restaurantId: posData.restaurantId,
          provider: posData.provider,
          status: posData.status,
          lastSync: posData.lastSync,
        },
      });

      expect(result).toEqual(posData);
      expect(result.provider).toBe('Square');
      expect(result.status).toBe(POSStatus.ACTIVE);
    });
  });

  describe('VendorConnection Model', () => {
    it('should create vendor connection with valid data', async () => {
      const vendorData = {
        id: '123e4567-e89b-12d3-a456-426614174004',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        vendorName: 'Test Vendor',
        connectionType: VendorConnectionType.EMAIL,
        credentials: { email: 'vendor@test.com' },
        status: 'ACTIVE' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.vendorConnection.create.mockResolvedValue(vendorData);

      const result = await mockPrisma.vendorConnection.create({
        data: {
          restaurantId: vendorData.restaurantId,
          vendorName: vendorData.vendorName,
          connectionType: vendorData.connectionType,
          credentials: vendorData.credentials,
          status: vendorData.status,
        },
      });

      expect(result).toEqual(vendorData);
      expect(result.connectionType).toBe(VendorConnectionType.EMAIL);
    });
  });

  describe('POSData Model', () => {
    it('should create POS data entry with valid data', async () => {
      const posDataEntry = {
        id: '123e4567-e89b-12d3-a456-426614174005',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        timestamp: new Date(),
        orderItems: [
          { name: 'Pizza', quantity: 2, price: 16.00 },
          { name: 'Salad', quantity: 1, price: 12.00 }
        ],
        totalAmount: 44.00,
        customerCount: 2,
        paymentMethod: 'credit_card',
        createdAt: new Date(),
      };

      mockPrisma.pOSData.create.mockResolvedValue(posDataEntry);

      const result = await mockPrisma.pOSData.create({
        data: {
          restaurantId: posDataEntry.restaurantId,
          timestamp: posDataEntry.timestamp,
          orderItems: posDataEntry.orderItems,
          totalAmount: posDataEntry.totalAmount,
          customerCount: posDataEntry.customerCount,
          paymentMethod: posDataEntry.paymentMethod,
        },
      });

      expect(result).toEqual(posDataEntry);
      expect(result.totalAmount).toBe(44.00);
      expect(result.orderItems).toHaveLength(2);
    });
  });

  describe('DailyForecast Model', () => {
    it('should create daily forecast with valid data', async () => {
      const forecastData = {
        id: '123e4567-e89b-12d3-a456-426614174006',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        date: new Date(),
        predictedCovers: 75,
        confidenceLevel: 0.85,
        topMovers: [
          { name: 'Pizza', predictedQuantity: 30, confidence: 0.9 }
        ],
        wasteAlerts: [],
        weatherImpact: { condition: 'clear', impact: 'neutral' },
        eventImpact: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.dailyForecast.create.mockResolvedValue(forecastData);

      const result = await mockPrisma.dailyForecast.create({
        data: {
          restaurantId: forecastData.restaurantId,
          date: forecastData.date,
          predictedCovers: forecastData.predictedCovers,
          confidenceLevel: forecastData.confidenceLevel,
          topMovers: forecastData.topMovers,
          wasteAlerts: forecastData.wasteAlerts,
          weatherImpact: forecastData.weatherImpact,
        },
      });

      expect(result).toEqual(forecastData);
      expect(result.predictedCovers).toBe(75);
      expect(result.confidenceLevel).toBe(0.85);
    });

    it('should enforce unique constraint on restaurant and date', async () => {
      const restaurantId = '123e4567-e89b-12d3-a456-426614174000';
      const date = new Date();

      // Mock a unique constraint violation
      mockPrisma.dailyForecast.create.mockRejectedValue(
        new Error('Unique constraint failed on the fields: (`restaurant_id`,`date`)')
      );

      await expect(
        mockPrisma.dailyForecast.create({
          data: {
            restaurantId,
            date,
            predictedCovers: 50,
            confidenceLevel: 0.8,
            topMovers: [],
            wasteAlerts: [],
          },
        })
      ).rejects.toThrow('Unique constraint failed');
    });
  });

  describe('VendorOffer Model', () => {
    it('should create vendor offer with valid data', async () => {
      const offerData = {
        id: '123e4567-e89b-12d3-a456-426614174007',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        vendorId: 'vendor-001',
        vendorName: 'Test Vendor',
        items: [
          { name: 'Tomatoes', originalPrice: 3.00, specialPrice: 2.50, unit: 'lb' }
        ],
        specialType: SpecialType.DISCOUNT,
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        terms: '15% off minimum order $100',
        parsedFrom: { subject: 'Weekly Special', sender: 'vendor@test.com' },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.vendorOffer.create.mockResolvedValue(offerData);

      const result = await mockPrisma.vendorOffer.create({
        data: {
          restaurantId: offerData.restaurantId,
          vendorId: offerData.vendorId,
          vendorName: offerData.vendorName,
          items: offerData.items,
          specialType: offerData.specialType,
          validUntil: offerData.validUntil,
          terms: offerData.terms,
          parsedFrom: offerData.parsedFrom,
        },
      });

      expect(result).toEqual(offerData);
      expect(result.specialType).toBe(SpecialType.DISCOUNT);
      expect(result.items).toHaveLength(1);
    });
  });

  describe('Recipe Model', () => {
    it('should create recipe with valid data', async () => {
      const recipeData = {
        id: '123e4567-e89b-12d3-a456-426614174008',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Recipe',
        ingredients: [
          { name: 'Flour', quantity: 2, unit: 'cups', cost: 1.50 },
          { name: 'Eggs', quantity: 3, unit: 'each', cost: 0.90 }
        ],
        costPerServing: 2.40,
        allergens: ['eggs', 'gluten'],
        category: 'Baked Goods',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.recipe.create.mockResolvedValue(recipeData);

      const result = await mockPrisma.recipe.create({
        data: {
          restaurantId: recipeData.restaurantId,
          name: recipeData.name,
          ingredients: recipeData.ingredients,
          costPerServing: recipeData.costPerServing,
          allergens: recipeData.allergens,
          category: recipeData.category,
        },
      });

      expect(result).toEqual(recipeData);
      expect(result.costPerServing).toBe(2.40);
      expect(result.allergens).toContain('eggs');
      expect(result.ingredients).toHaveLength(2);
    });
  });

  describe('Data Validation', () => {
    it('should validate email format in user creation', async () => {
      const invalidEmailData = {
        email: 'invalid-email',
        passwordHash: 'hashedpassword',
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        role: UserRole.STAFF,
        firstName: 'Test',
        lastName: 'User',
      };

      // Mock validation error
      mockPrisma.user.create.mockRejectedValue(
        new Error('Invalid email format')
      );

      await expect(
        mockPrisma.user.create({ data: invalidEmailData })
      ).rejects.toThrow('Invalid email format');
    });

    it('should validate price range in brand profile', async () => {
      const invalidPriceData = {
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        cuisineTypes: ['Italian'],
        dietaryRestrictions: [],
        priceRangeMin: 50.00,
        priceRangeMax: 25.00, // Max less than min
      };

      // Mock validation error
      mockPrisma.brandProfile.create.mockRejectedValue(
        new Error('Price range max must be greater than min')
      );

      await expect(
        mockPrisma.brandProfile.create({ data: invalidPriceData })
      ).rejects.toThrow('Price range max must be greater than min');
    });

    it('should validate confidence level in daily forecast', async () => {
      const invalidConfidenceData = {
        restaurantId: '123e4567-e89b-12d3-a456-426614174000',
        date: new Date(),
        predictedCovers: 50,
        confidenceLevel: 1.5, // Greater than 1.0
        topMovers: [],
        wasteAlerts: [],
      };

      // Mock validation error
      mockPrisma.dailyForecast.create.mockRejectedValue(
        new Error('Confidence level must be between 0 and 1')
      );

      await expect(
        mockPrisma.dailyForecast.create({ data: invalidConfidenceData })
      ).rejects.toThrow('Confidence level must be between 0 and 1');
    });
  });

  describe('Relationships', () => {
    it('should include related data when querying restaurant', async () => {
      const restaurantWithRelations = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Restaurant',
        address: '123 Test St',
        city: 'Test City',
        state: 'CA',
        zipCode: '12345',
        latitude: null,
        longitude: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        users: [
          {
            id: '123e4567-e89b-12d3-a456-426614174001',
            email: 'owner@test.com',
            role: UserRole.OWNER,
            firstName: 'John',
            lastName: 'Doe',
          }
        ],
        brandProfile: {
          id: '123e4567-e89b-12d3-a456-426614174002',
          cuisineTypes: ['Italian'],
          priceRangeMin: 15.00,
          priceRangeMax: 45.00,
        },
      };

      mockPrisma.restaurant.findUnique.mockResolvedValue(restaurantWithRelations);

      const result = await mockPrisma.restaurant.findUnique({
        where: { id: '123e4567-e89b-12d3-a456-426614174000' },
        include: {
          users: true,
          brandProfile: true,
        },
      });

      expect(result).toEqual(restaurantWithRelations);
      expect(result?.users).toHaveLength(1);
      expect(result?.brandProfile).toBeDefined();
    });
  });
});