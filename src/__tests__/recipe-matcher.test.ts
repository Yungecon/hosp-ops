import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';
import { RecipeMatcherService } from '../services/recipe-matcher';
import { VendorOffer } from '../services/vendor-email-parser';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => mockDeep<PrismaClient>()),
}));

describe('RecipeMatcherService', () => {
  let service: RecipeMatcherService;
  let prismaMock: DeepMockProxy<PrismaClient>;

  beforeEach(() => {
    prismaMock = mockDeep<PrismaClient>();
    service = new RecipeMatcherService(prismaMock as any);
    mockReset(prismaMock);
  });

  const mockRecipes = [
    {
      id: 'recipe_1',
      restaurantId: 'restaurant_123',
      name: 'Classic Burger',
      ingredients: JSON.stringify([
        { ingredientId: 'ing_1', name: 'Ground Beef', quantity: 0.25, unit: 'lb', cost: 6.00 },
        { ingredientId: 'ing_2', name: 'Lettuce', quantity: 2, unit: 'leaves', cost: 0.50 },
        { ingredientId: 'ing_3', name: 'Tomato', quantity: 2, unit: 'slices', cost: 0.75 },
        { ingredientId: 'ing_4', name: 'Onion', quantity: 1, unit: 'slice', cost: 0.25 },
      ]),
      costPerServing: 7.50,
      allergens: JSON.stringify(['gluten']),
      category: 'entree',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'recipe_2',
      restaurantId: 'restaurant_123',
      name: 'Caesar Salad',
      ingredients: JSON.stringify([
        { ingredientId: 'ing_5', name: 'Romaine Lettuce', quantity: 4, unit: 'oz', cost: 2.00 },
        { ingredientId: 'ing_6', name: 'Parmesan Cheese', quantity: 1, unit: 'oz', cost: 1.50 },
        { ingredientId: 'ing_7', name: 'Croutons', quantity: 0.5, unit: 'cup', cost: 0.75 },
      ]),
      costPerServing: 4.25,
      allergens: JSON.stringify(['dairy']),
      category: 'salad',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'recipe_3',
      restaurantId: 'restaurant_123',
      name: 'Grilled Salmon',
      ingredients: JSON.stringify([
        { ingredientId: 'ing_8', name: 'Atlantic Salmon', quantity: 6, unit: 'oz', cost: 8.00 },
        { ingredientId: 'ing_9', name: 'Lemon', quantity: 0.5, unit: 'piece', cost: 0.50 },
        { ingredientId: 'ing_10', name: 'Olive Oil', quantity: 1, unit: 'tbsp', cost: 0.25 },
      ]),
      costPerServing: 8.75,
      allergens: JSON.stringify(['fish']),
      category: 'entree',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockVendorOffers: VendorOffer[] = [
    {
      vendorId: 'sysco',
      vendorName: 'Sysco',
      items: [
        {
          id: 'item_1',
          name: 'Ground Beef 80/20',
          category: 'meat',
          unit: 'lb',
          price: 4.99,
          originalPrice: 6.25,
          discount: 20,
        },
        {
          id: 'item_2',
          name: 'Fresh Romaine Lettuce',
          category: 'produce',
          unit: 'lb',
          price: 2.49,
          originalPrice: 3.25,
          discount: 23,
        },
        {
          id: 'item_3',
          name: 'Atlantic Salmon Fillet',
          category: 'seafood',
          unit: 'lb',
          price: 8.99,
          originalPrice: 12.50,
          discount: 28,
        },
      ],
      specialType: 'discount',
      parsedFrom: {
        from: 'sales@syscofood.com',
        subject: 'Weekly Specials',
        body: 'Test email body',
        receivedAt: new Date(),
      },
      confidence: 0.8,
    },
  ];

  beforeEach(() => {
    prismaMock.recipe.findMany.mockResolvedValue(mockRecipes);
  });

  describe('matchOffersToRecipes', () => {
    it('should match vendor offers to recipes successfully', async () => {
      const results = await service.matchOffersToRecipes('restaurant_123', mockVendorOffers);

      expect(results).toHaveLength(1);
      expect(results[0].totalMatches).toBeGreaterThan(0);
      expect(results[0].recipeMatches.length).toBeGreaterThan(0);
      expect(results[0].confidence).toBeGreaterThan(0);

      // Check that ground beef matches burger recipe
      const burgerMatch = results[0].recipeMatches.find(match => 
        match.recipeName === 'Classic Burger'
      );
      expect(burgerMatch).toBeDefined();
      expect(burgerMatch?.matchedItems.length).toBeGreaterThan(0);

      // Check that salmon matches salmon recipe
      const salmonMatch = results[0].recipeMatches.find(match => 
        match.recipeName === 'Grilled Salmon'
      );
      expect(salmonMatch).toBeDefined();
    });

    it('should calculate potential savings correctly', async () => {
      const results = await service.matchOffersToRecipes('restaurant_123', mockVendorOffers);

      const burgerMatch = results[0].recipeMatches.find(match => 
        match.recipeName === 'Classic Burger'
      );

      expect(burgerMatch?.totalPotentialSavings).toBeGreaterThan(0);
      
      // Ground beef at $4.99 vs current cost $6.00 should show savings
      const beefMatch = burgerMatch?.matchedItems.find(item => 
        item.vendorItem.name.includes('Ground Beef')
      );
      expect(beefMatch?.potentialSavings).toBeGreaterThan(0);
    });

    it('should handle no recipe matches', async () => {
      prismaMock.recipe.findMany.mockResolvedValue([]);

      const results = await service.matchOffersToRecipes('restaurant_123', mockVendorOffers);

      expect(results).toHaveLength(0);
    });

    it('should identify unmatched items', async () => {
      const offerWithUnmatchedItems: VendorOffer[] = [
        {
          ...mockVendorOffers[0],
          items: [
            ...mockVendorOffers[0].items,
            {
              id: 'item_4',
              name: 'Exotic Fruit Blend',
              category: 'produce',
              unit: 'case',
              price: 25.99,
            },
          ],
        },
      ];

      const results = await service.matchOffersToRecipes('restaurant_123', offerWithUnmatchedItems);

      expect(results[0].unmatchedItems.length).toBeGreaterThan(0);
      const unmatchedItem = results[0].unmatchedItems.find(item => 
        item.name === 'Exotic Fruit Blend'
      );
      expect(unmatchedItem).toBeDefined();
    });

    it('should sort recipe matches by potential savings', async () => {
      const results = await service.matchOffersToRecipes('restaurant_123', mockVendorOffers);

      const matches = results[0].recipeMatches;
      if (matches.length > 1) {
        for (let i = 0; i < matches.length - 1; i++) {
          expect(matches[i].totalPotentialSavings).toBeGreaterThanOrEqual(
            matches[i + 1].totalPotentialSavings
          );
        }
      }
    });
  });

  describe('getHighValueMatches', () => {
    it('should return matches with high potential savings', async () => {
      const highValueMatches = await service.getHighValueMatches(
        'restaurant_123',
        mockVendorOffers,
        1.0 // Minimum $1 savings
      );

      expect(highValueMatches.length).toBeGreaterThan(0);
      highValueMatches.forEach(match => {
        expect(match.totalPotentialSavings).toBeGreaterThanOrEqual(1.0);
      });
    });

    it('should filter out low-value matches', async () => {
      const highValueMatches = await service.getHighValueMatches(
        'restaurant_123',
        mockVendorOffers,
        100.0 // Very high minimum savings
      );

      expect(highValueMatches.length).toBe(0);
    });
  });

  describe('generateRecommendations', () => {
    it('should generate actionable recommendations', async () => {
      const recommendations = await service.generateRecommendations(
        'restaurant_123',
        mockVendorOffers
      );

      expect(recommendations.length).toBeGreaterThan(0);
      expect(recommendations.length).toBeLessThanOrEqual(5);
      
      recommendations.forEach(recommendation => {
        expect(recommendation).toContain('Consider');
        expect(recommendation).toContain('potential savings');
        expect(recommendation).toMatch(/\$\d+\.\d{2}/); // Should contain dollar amount
      });
    });

    it('should handle no recommendations case', async () => {
      // Mock recipes with very high costs so no savings are possible
      const expensiveRecipes = mockRecipes.map(recipe => ({
        ...recipe,
        ingredients: JSON.stringify(
          JSON.parse(recipe.ingredients).map((ing: any) => ({
            ...ing,
            cost: 1.00, // Very low cost so vendor prices won't be better
          }))
        ),
      }));

      prismaMock.recipe.findMany.mockResolvedValue(expensiveRecipes);

      const recommendations = await service.generateRecommendations(
        'restaurant_123',
        mockVendorOffers
      );

      expect(recommendations.length).toBe(0);
    });
  });

  describe('match scoring', () => {
    it('should give high scores for exact name matches', async () => {
      const exactMatchOffer: VendorOffer[] = [
        {
          ...mockVendorOffers[0],
          items: [
            {
              id: 'item_exact',
              name: 'Ground Beef', // Exact match with recipe ingredient
              category: 'meat',
              unit: 'lb',
              price: 4.99,
            },
          ],
        },
      ];

      const results = await service.matchOffersToRecipes('restaurant_123', exactMatchOffer);

      const burgerMatch = results[0].recipeMatches.find(match => 
        match.recipeName === 'Classic Burger'
      );
      
      expect(burgerMatch?.matchConfidence).toBeGreaterThan(0.8);
    });

    it('should handle partial name matches', async () => {
      const partialMatchOffer: VendorOffer[] = [
        {
          ...mockVendorOffers[0],
          items: [
            {
              id: 'item_partial',
              name: 'Beef Ground Chuck', // Partial match with "Ground Beef"
              category: 'meat',
              unit: 'lb',
              price: 4.99,
            },
          ],
        },
      ];

      const results = await service.matchOffersToRecipes('restaurant_123', partialMatchOffer);

      const burgerMatch = results[0].recipeMatches.find(match => 
        match.recipeName === 'Classic Burger'
      );
      
      expect(burgerMatch?.matchConfidence).toBeGreaterThan(0.3);
      expect(burgerMatch?.matchConfidence).toBeLessThan(0.8);
    });

    it('should consider unit compatibility in scoring', async () => {
      const compatibleUnitOffer: VendorOffer[] = [
        {
          ...mockVendorOffers[0],
          items: [
            {
              id: 'item_unit',
              name: 'Ground Beef',
              category: 'meat',
              unit: 'pound', // Compatible with 'lb'
              price: 4.99,
            },
          ],
        },
      ];

      const results = await service.matchOffersToRecipes('restaurant_123', compatibleUnitOffer);

      const burgerMatch = results[0].recipeMatches.find(match => 
        match.recipeName === 'Classic Burger'
      );
      
      expect(burgerMatch?.matchConfidence).toBeGreaterThan(0.8);
    });
  });

  describe('error handling', () => {
    it('should handle database errors gracefully', async () => {
      prismaMock.recipe.findMany.mockRejectedValue(new Error('Database connection failed'));

      await expect(service.matchOffersToRecipes('restaurant_123', mockVendorOffers))
        .rejects.toThrow('Failed to match offers');
    });

    it('should handle malformed recipe data', async () => {
      const malformedRecipes = [
        {
          id: 'recipe_bad',
          restaurantId: 'restaurant_123',
          name: 'Bad Recipe',
          ingredients: 'invalid json',
          costPerServing: 5.00,
          allergens: JSON.stringify([]),
          category: 'entree',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prismaMock.recipe.findMany.mockResolvedValue(malformedRecipes);

      await expect(service.matchOffersToRecipes('restaurant_123', mockVendorOffers))
        .rejects.toThrow();
    });

    it('should handle empty offers array', async () => {
      const results = await service.matchOffersToRecipes('restaurant_123', []);

      expect(results).toHaveLength(0);
    });
  });

  describe('category matching', () => {
    it('should match items by category', async () => {
      const results = await service.matchOffersToRecipes('restaurant_123', mockVendorOffers);

      // Meat items should match meat ingredients
      const beefMatches = results[0].recipeMatches.flatMap(match => 
        match.matchedItems.filter(item => 
          item.vendorItem.category === 'meat' && 
          item.recipeIngredient.name.toLowerCase().includes('beef')
        )
      );
      expect(beefMatches.length).toBeGreaterThan(0);

      // Seafood items should match seafood ingredients
      const salmonMatches = results[0].recipeMatches.flatMap(match => 
        match.matchedItems.filter(item => 
          item.vendorItem.category === 'seafood' && 
          item.recipeIngredient.name.toLowerCase().includes('salmon')
        )
      );
      expect(salmonMatches.length).toBeGreaterThan(0);
    });
  });
});