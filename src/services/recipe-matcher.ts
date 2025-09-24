import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { VendorOffer, VendorItem } from './vendor-email-parser';

export interface RecipeMatch {
  recipeId: string;
  recipeName: string;
  matchedItems: MatchedItem[];
  totalPotentialSavings: number;
  matchConfidence: number;
}

export interface MatchedItem {
  vendorItem: VendorItem;
  recipeIngredient: RecipeIngredient;
  matchScore: number;
  potentialSavings: number;
  usageFrequency: number;
}

export interface RecipeIngredient {
  ingredientId: string;
  name: string;
  quantity: number;
  unit: string;
  cost: number;
  isOptional?: boolean;
}

export interface MatchingResult {
  totalMatches: number;
  recipeMatches: RecipeMatch[];
  unmatchedItems: VendorItem[];
  confidence: number;
}

export class RecipeMatcherService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Match vendor offers to restaurant recipes
   */
  async matchOffersToRecipes(
    restaurantId: string,
    offers: VendorOffer[]
  ): Promise<MatchingResult[]> {
    try {
      logger.info(`Matching ${offers.length} vendor offers to recipes for restaurant ${restaurantId}`);

      const recipes = await this.getRestaurantRecipes(restaurantId);
      if (recipes.length === 0) {
        logger.warn(`No recipes found for restaurant ${restaurantId}`);
        return [];
      }

      const results: MatchingResult[] = [];

      for (const offer of offers) {
        const matchingResult = await this.matchOfferToRecipes(offer, recipes);
        results.push(matchingResult);
      }

      return results;
    } catch (error) {
      logger.error('Error matching offers to recipes:', error);
      throw new Error(`Failed to match offers: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Match a single offer to all recipes
   */
  private async matchOfferToRecipes(
    offer: VendorOffer,
    recipes: any[]
  ): Promise<MatchingResult> {
    const recipeMatches: RecipeMatch[] = [];
    const unmatchedItems: VendorItem[] = [];

    for (const vendorItem of offer.items) {
      let itemMatched = false;

      for (const recipe of recipes) {
        const ingredients = JSON.parse(recipe.ingredients) as RecipeIngredient[];
        const matchedIngredients = this.findMatchingIngredients(vendorItem, ingredients);

        if (matchedIngredients.length > 0) {
          itemMatched = true;
          
          // Calculate potential savings and match confidence
          const matchedItems = matchedIngredients.map(ingredient => ({
            vendorItem,
            recipeIngredient: ingredient,
            matchScore: this.calculateMatchScore(vendorItem, ingredient),
            potentialSavings: this.calculatePotentialSavings(vendorItem, ingredient),
            usageFrequency: this.estimateUsageFrequency(recipe.name, ingredient.name),
          }));

          const totalPotentialSavings = matchedItems.reduce(
            (sum, item) => sum + item.potentialSavings, 0
          );

          const matchConfidence = matchedItems.reduce(
            (sum, item) => sum + item.matchScore, 0
          ) / matchedItems.length;

          recipeMatches.push({
            recipeId: recipe.id,
            recipeName: recipe.name,
            matchedItems,
            totalPotentialSavings,
            matchConfidence,
          });
        }
      }

      if (!itemMatched) {
        unmatchedItems.push(vendorItem);
      }
    }

    // Sort recipe matches by potential savings (highest first)
    recipeMatches.sort((a, b) => b.totalPotentialSavings - a.totalPotentialSavings);

    const confidence = recipeMatches.length > 0 
      ? recipeMatches.reduce((sum, match) => sum + match.matchConfidence, 0) / recipeMatches.length
      : 0;

    return {
      totalMatches: recipeMatches.length,
      recipeMatches,
      unmatchedItems,
      confidence,
    };
  }

  /**
   * Find matching ingredients for a vendor item
   */
  private findMatchingIngredients(
    vendorItem: VendorItem,
    ingredients: RecipeIngredient[]
  ): RecipeIngredient[] {
    const matches: RecipeIngredient[] = [];

    for (const ingredient of ingredients) {
      const matchScore = this.calculateMatchScore(vendorItem, ingredient);
      if (matchScore > 0.6) { // Threshold for considering a match
        matches.push(ingredient);
      }
    }

    return matches;
  }

  /**
   * Calculate match score between vendor item and recipe ingredient
   */
  private calculateMatchScore(vendorItem: VendorItem, ingredient: RecipeIngredient): number {
    let score = 0;

    // Exact name match
    if (vendorItem.name.toLowerCase() === ingredient.name.toLowerCase()) {
      return 1.0;
    }

    // Partial name match
    const vendorWords = vendorItem.name.toLowerCase().split(/\s+/);
    const ingredientWords = ingredient.name.toLowerCase().split(/\s+/);
    
    let matchingWords = 0;
    for (const vendorWord of vendorWords) {
      for (const ingredientWord of ingredientWords) {
        if (vendorWord === ingredientWord) {
          matchingWords++;
        } else if (vendorWord.includes(ingredientWord) || ingredientWord.includes(vendorWord)) {
          matchingWords += 0.5;
        }
      }
    }

    const wordMatchScore = matchingWords / Math.max(vendorWords.length, ingredientWords.length);
    score += wordMatchScore * 0.7;

    // Unit compatibility
    if (this.areUnitsCompatible(vendorItem.unit, ingredient.unit)) {
      score += 0.2;
    }

    // Category match
    if (this.isCategoryMatch(vendorItem, ingredient)) {
      score += 0.1;
    }

    return Math.min(score, 1.0);
  }

  /**
   * Check if units are compatible for comparison
   */
  private areUnitsCompatible(vendorUnit: string, ingredientUnit: string): boolean {
    const unitGroups = [
      ['lb', 'lbs', 'pound', 'pounds', 'oz', 'ounce', 'ounces'],
      ['gal', 'gallon', 'gallons', 'qt', 'quart', 'quarts', 'cup', 'cups'],
      ['case', 'cases', 'box', 'boxes', 'pack', 'packs'],
      ['each', 'piece', 'pieces', 'item', 'items'],
    ];

    const vendorUnitLower = vendorUnit.toLowerCase();
    const ingredientUnitLower = ingredientUnit.toLowerCase();

    for (const group of unitGroups) {
      if (group.includes(vendorUnitLower) && group.includes(ingredientUnitLower)) {
        return true;
      }
    }

    return vendorUnitLower === ingredientUnitLower;
  }

  /**
   * Check if vendor item category matches ingredient type
   */
  private isCategoryMatch(vendorItem: VendorItem, ingredient: RecipeIngredient): boolean {
    // This is a simplified category matching
    // In a real implementation, this would use more sophisticated categorization
    const vendorCategory = vendorItem.category.toLowerCase();
    const ingredientName = ingredient.name.toLowerCase();

    const categoryKeywords: { [category: string]: string[] } = {
      'produce': ['lettuce', 'tomato', 'onion', 'spinach', 'basil', 'carrot', 'celery'],
      'meat': ['beef', 'chicken', 'pork', 'lamb', 'turkey', 'steak'],
      'seafood': ['fish', 'salmon', 'shrimp', 'crab', 'lobster', 'tuna'],
      'dairy': ['milk', 'cheese', 'butter', 'cream', 'yogurt'],
      'pantry': ['flour', 'sugar', 'oil', 'salt', 'pepper', 'spice'],
    };

    const keywords = categoryKeywords[vendorCategory] || [];
    return keywords.some(keyword => ingredientName.includes(keyword));
  }

  /**
   * Calculate potential savings from using vendor item
   */
  private calculatePotentialSavings(
    vendorItem: VendorItem,
    ingredient: RecipeIngredient
  ): number {
    // Convert units if necessary (simplified conversion)
    const vendorPricePerUnit = vendorItem.price;
    const currentCostPerUnit = ingredient.cost;

    if (vendorItem.originalPrice && vendorItem.originalPrice > vendorItem.price) {
      // Use discount price vs current cost
      const savings = Math.max(0, currentCostPerUnit - vendorItem.price);
      return savings * ingredient.quantity;
    } else if (currentCostPerUnit > vendorPricePerUnit) {
      // Regular price comparison
      const savings = currentCostPerUnit - vendorPricePerUnit;
      return savings * ingredient.quantity;
    }

    return 0;
  }

  /**
   * Estimate usage frequency for an ingredient in a recipe
   */
  private estimateUsageFrequency(recipeName: string, ingredientName: string): number {
    // This is a simplified estimation
    // In a real implementation, this would use historical POS data
    
    // Common ingredients get higher frequency
    const commonIngredients = ['salt', 'pepper', 'oil', 'onion', 'garlic'];
    if (commonIngredients.some(common => ingredientName.toLowerCase().includes(common))) {
      return 0.9;
    }

    // Main ingredients in recipe name get high frequency
    if (recipeName.toLowerCase().includes(ingredientName.toLowerCase())) {
      return 0.8;
    }

    // Default frequency
    return 0.5;
  }

  /**
   * Get all recipes for a restaurant
   */
  private async getRestaurantRecipes(restaurantId: string): Promise<any[]> {
    return await this.prisma.recipe.findMany({
      where: { restaurantId },
      select: {
        id: true,
        name: true,
        ingredients: true,
        costPerServing: true,
        category: true,
      },
    });
  }

  /**
   * Get recipe matches with high potential savings
   */
  async getHighValueMatches(
    restaurantId: string,
    offers: VendorOffer[],
    minSavings: number = 10
  ): Promise<RecipeMatch[]> {
    const matchingResults = await this.matchOffersToRecipes(restaurantId, offers);
    
    const highValueMatches: RecipeMatch[] = [];
    
    for (const result of matchingResults) {
      const valuableMatches = result.recipeMatches.filter(
        match => match.totalPotentialSavings >= minSavings
      );
      highValueMatches.push(...valuableMatches);
    }

    // Sort by potential savings (highest first)
    return highValueMatches.sort((a, b) => b.totalPotentialSavings - a.totalPotentialSavings);
  }

  /**
   * Generate recommendations based on recipe matches
   */
  async generateRecommendations(
    restaurantId: string,
    offers: VendorOffer[]
  ): Promise<string[]> {
    const matchingResults = await this.matchOffersToRecipes(restaurantId, offers);
    const recommendations: string[] = [];

    for (const result of matchingResults) {
      if (result.recipeMatches.length === 0) continue;

      const topMatch = result.recipeMatches[0];
      if (topMatch.totalPotentialSavings > 5) {
        const savings = topMatch.totalPotentialSavings.toFixed(2);
        recommendations.push(
          `Consider ${topMatch.matchedItems[0].vendorItem.name} for ${topMatch.recipeName} - potential savings: $${savings}`
        );
      }
    }

    return recommendations.slice(0, 5); // Return top 5 recommendations
  }
}