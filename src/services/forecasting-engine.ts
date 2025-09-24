import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { MenuItem, WasteAlert, WeatherImpact, EventImpact } from '../types/database';

export interface DailyForecastResult {
  restaurantId: string;
  date: Date;
  predictedCovers: number;
  confidenceLevel: number;
  topMovers: MenuItem[];
  wasteAlerts: WasteAlert[];
  weatherImpact?: WeatherImpact;
  eventImpact?: EventImpact[];
  reasoning: string[];
}

export interface HistoricalPattern {
  dayOfWeek: number;
  averageCovers: number;
  averageRevenue: number;
  topItems: { [itemName: string]: number };
  seasonalMultiplier: number;
}

export interface SalesVelocity {
  itemName: string;
  averageDailyQuantity: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  velocity: number;
  confidence: number;
}

export interface InventoryRisk {
  ingredient: string;
  estimatedDaysRemaining: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  recommendation: string;
}

export class ForecastingEngine {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Generate a comprehensive daily forecast for a restaurant
   */
  async generateDailyForecast(restaurantId: string, date: Date): Promise<DailyForecastResult> {
    try {
      logger.info(`Generating forecast for restaurant ${restaurantId} on ${date.toISOString()}`);

      // Get historical data for analysis
      const historicalData = await this.getHistoricalData(restaurantId, date);
      
      if (historicalData.length === 0) {
        return this.generateLimitedForecast(restaurantId, date);
      }

      // Analyze patterns
      const patterns = await this.analyzeHistoricalPatterns(historicalData, date);
      
      // Predict covers
      const coverPrediction = this.predictCovers(patterns, date);
      
      // Predict top movers
      const topMovers = await this.predictTopMovers(restaurantId, date, historicalData);
      
      // Identify waste risks
      const wasteAlerts = await this.identifyWasteRisks(restaurantId, topMovers);

      // Calculate confidence level
      const confidenceLevel = this.calculateConfidenceLevel(historicalData.length, patterns);

      // Generate reasoning
      const reasoning = this.generateReasoning(patterns, coverPrediction, topMovers, wasteAlerts);

      const forecast: DailyForecastResult = {
        restaurantId,
        date,
        predictedCovers: Math.round(coverPrediction.covers),
        confidenceLevel,
        topMovers,
        wasteAlerts,
        reasoning,
      };

      // Store forecast in database
      await this.storeForecast(forecast);

      return forecast;
    } catch (error) {
      logger.error('Error generating daily forecast:', error);
      throw new Error(`Failed to generate forecast: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get historical POS data for analysis
   */
  private async getHistoricalData(restaurantId: string, targetDate: Date): Promise<any[]> {
    const endDate = new Date(targetDate);
    endDate.setDate(endDate.getDate() - 1); // Exclude target date
    
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 90); // Look back 90 days

    const data = await this.prisma.pOSData.findMany({
      where: {
        restaurantId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        timestamp: 'asc',
      },
    });

    return data.map(record => ({
      ...record,
      orderItems: JSON.parse(record.orderItems),
    }));
  }

  /**
   * Analyze historical patterns for forecasting
   */
  private async analyzeHistoricalPatterns(historicalData: any[], targetDate: Date): Promise<HistoricalPattern> {
    const targetDayOfWeek = targetDate.getDay();
    const targetMonth = targetDate.getMonth();

    // Group data by day of week
    const dayOfWeekData = historicalData.filter(record => 
      new Date(record.timestamp).getDay() === targetDayOfWeek
    );

    // Calculate averages for the target day of week
    const totalCovers = dayOfWeekData.reduce((sum, record) => sum + record.customerCount, 0);
    const totalRevenue = dayOfWeekData.reduce((sum, record) => sum + record.totalAmount, 0);
    const averageCovers = dayOfWeekData.length > 0 ? totalCovers / dayOfWeekData.length : 0;
    const averageRevenue = dayOfWeekData.length > 0 ? totalRevenue / dayOfWeekData.length : 0;

    // Analyze top items for this day of week
    const itemCounts: { [itemName: string]: number } = {};
    dayOfWeekData.forEach(record => {
      record.orderItems.forEach((item: any) => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + item.quantity;
      });
    });

    // Calculate seasonal multiplier based on historical data for this month
    const monthData = historicalData.filter(record => 
      new Date(record.timestamp).getMonth() === targetMonth
    );
    const monthlyAverage = monthData.length > 0 
      ? monthData.reduce((sum, record) => sum + record.customerCount, 0) / monthData.length
      : averageCovers;
    
    const overallAverage = historicalData.length > 0
      ? historicalData.reduce((sum, record) => sum + record.customerCount, 0) / historicalData.length
      : averageCovers;

    const seasonalMultiplier = overallAverage > 0 ? monthlyAverage / overallAverage : 1;

    return {
      dayOfWeek: targetDayOfWeek,
      averageCovers,
      averageRevenue,
      topItems: itemCounts,
      seasonalMultiplier,
    };
  }

  /**
   * Predict covers based on historical patterns
   */
  private predictCovers(patterns: HistoricalPattern, targetDate: Date): { covers: number; reasoning: string } {
    let predictedCovers = patterns.averageCovers * patterns.seasonalMultiplier;

    // Apply day-of-week adjustments
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[patterns.dayOfWeek];

    let reasoning = `Base prediction for ${dayName}: ${Math.round(patterns.averageCovers)} covers`;
    
    if (patterns.seasonalMultiplier !== 1) {
      reasoning += `, seasonal adjustment: ${(patterns.seasonalMultiplier * 100 - 100).toFixed(1)}%`;
    }

    // Apply special date adjustments (holidays, etc.)
    const specialDateMultiplier = this.getSpecialDateMultiplier(targetDate);
    if (specialDateMultiplier !== 1) {
      predictedCovers *= specialDateMultiplier;
      reasoning += `, special date adjustment: ${(specialDateMultiplier * 100 - 100).toFixed(1)}%`;
    }

    return {
      covers: Math.max(0, predictedCovers),
      reasoning,
    };
  }

  /**
   * Predict top moving items based on sales velocity
   */
  async predictTopMovers(restaurantId: string, date: Date, historicalData: any[]): Promise<MenuItem[]> {
    const targetDayOfWeek = date.getDay();
    
    // Filter data for the same day of week
    const relevantData = historicalData.filter(record => 
      new Date(record.timestamp).getDay() === targetDayOfWeek
    );

    // Calculate sales velocity for each item
    const itemVelocities: { [itemName: string]: SalesVelocity } = {};
    
    relevantData.forEach(record => {
      record.orderItems.forEach((item: any) => {
        if (!itemVelocities[item.name]) {
          itemVelocities[item.name] = {
            itemName: item.name,
            averageDailyQuantity: 0,
            trend: 'stable',
            velocity: 0,
            confidence: 0,
          };
        }
        itemVelocities[item.name].averageDailyQuantity += item.quantity;
      });
    });

    // Calculate averages and trends
    const dayCount = relevantData.length;
    Object.keys(itemVelocities).forEach(itemName => {
      const velocity = itemVelocities[itemName];
      velocity.averageDailyQuantity = dayCount > 0 ? velocity.averageDailyQuantity / dayCount : 0;
      velocity.velocity = velocity.averageDailyQuantity;
      velocity.confidence = Math.min(dayCount / 4, 1); // Higher confidence with more data points
      
      // Simple trend analysis (last 30 days vs previous 30 days)
      const recentData = relevantData.slice(-Math.ceil(dayCount / 2));
      const olderData = relevantData.slice(0, Math.floor(dayCount / 2));
      
      const recentAvg = this.calculateItemAverage(recentData, itemName);
      const olderAvg = this.calculateItemAverage(olderData, itemName);
      
      if (recentAvg > olderAvg * 1.1) {
        velocity.trend = 'increasing';
      } else if (recentAvg < olderAvg * 0.9) {
        velocity.trend = 'decreasing';
      }
    });

    // Sort by velocity and return top movers
    const topMovers = Object.values(itemVelocities)
      .sort((a, b) => b.velocity - a.velocity)
      .slice(0, 10)
      .map(velocity => ({
        id: velocity.itemName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name: velocity.itemName,
        category: 'menu-item',
        price: 0, // Would need to be calculated from historical data
        predictedQuantity: Math.round(velocity.averageDailyQuantity),
        confidence: velocity.confidence,
      }));

    return topMovers;
  }

  /**
   * Identify waste risks based on inventory turnover patterns
   */
  async identifyWasteRisks(restaurantId: string, topMovers: MenuItem[]): Promise<WasteAlert[]> {
    const wasteAlerts: WasteAlert[] = [];

    // Get recipes to understand ingredient usage
    const recipes = await this.prisma.recipe.findMany({
      where: { restaurantId },
    });

    const ingredientUsage: { [ingredient: string]: number } = {};

    // Calculate expected ingredient usage based on predicted top movers
    recipes.forEach(recipe => {
      const ingredients = JSON.parse(recipe.ingredients);
      const topMover = topMovers.find(item => 
        item.name.toLowerCase().includes(recipe.name.toLowerCase()) ||
        recipe.name.toLowerCase().includes(item.name.toLowerCase())
      );

      if (topMover && topMover.predictedQuantity) {
        ingredients.forEach((ingredient: any) => {
          const usage = ingredient.quantity * (topMover.predictedQuantity || 0);
          ingredientUsage[ingredient.name] = (ingredientUsage[ingredient.name] || 0) + usage;
        });
      }
    });

    // Identify ingredients with low predicted usage (potential waste)
    Object.keys(ingredientUsage).forEach(ingredient => {
      const usage = ingredientUsage[ingredient];
      
      // Simple heuristic: if usage is very low, flag as potential waste
      if (usage < 5) { // Less than 5 units expected to be used
        const severity = usage < 1 ? 'CRITICAL' : usage < 3 ? 'HIGH' : 'MEDIUM';
        
        wasteAlerts.push({
          ingredient,
          quantity: usage,
          unit: 'units',
          expirationDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
          severity: severity as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
          recommendation: `Low predicted usage for ${ingredient}. Consider reducing prep or finding alternative uses.`,
        });
      }
    });

    return wasteAlerts.slice(0, 5); // Return top 5 waste alerts
  }

  /**
   * Calculate confidence level based on data availability and patterns
   */
  private calculateConfidenceLevel(dataPoints: number, patterns: HistoricalPattern): number {
    let confidence = 0;

    // Base confidence on data availability
    if (dataPoints >= 30) confidence += 0.4;
    else if (dataPoints >= 14) confidence += 0.3;
    else if (dataPoints >= 7) confidence += 0.2;
    else confidence += 0.1;

    // Add confidence based on pattern consistency
    if (patterns.averageCovers > 0) confidence += 0.3;
    if (Object.keys(patterns.topItems).length > 0) confidence += 0.2;
    if (patterns.seasonalMultiplier > 0.5 && patterns.seasonalMultiplier < 2) confidence += 0.1;

    return Math.min(confidence, 1.0);
  }

  /**
   * Generate reasoning for the forecast
   */
  private generateReasoning(
    patterns: HistoricalPattern,
    coverPrediction: { covers: number; reasoning: string },
    topMovers: MenuItem[],
    wasteAlerts: WasteAlert[]
  ): string[] {
    const reasoning: string[] = [];

    reasoning.push(coverPrediction.reasoning);

    if (topMovers.length > 0) {
      const topItem = topMovers[0];
      reasoning.push(`Top predicted item: ${topItem.name} (${topItem.predictedQuantity} expected)`);
    }

    if (wasteAlerts.length > 0) {
      const criticalAlerts = wasteAlerts.filter(alert => alert.severity === 'CRITICAL');
      if (criticalAlerts.length > 0) {
        reasoning.push(`Critical waste risk: ${criticalAlerts.length} ingredients need attention`);
      }
    }

    if (patterns.seasonalMultiplier > 1.2) {
      reasoning.push('Above-average seasonal demand expected');
    } else if (patterns.seasonalMultiplier < 0.8) {
      reasoning.push('Below-average seasonal demand expected');
    }

    return reasoning;
  }

  /**
   * Store forecast in database
   */
  private async storeForecast(forecast: DailyForecastResult): Promise<void> {
    await this.prisma.dailyForecast.upsert({
      where: {
        restaurantId_date: {
          restaurantId: forecast.restaurantId,
          date: forecast.date,
        },
      },
      update: {
        predictedCovers: forecast.predictedCovers,
        confidenceLevel: forecast.confidenceLevel,
        topMovers: JSON.stringify(forecast.topMovers),
        wasteAlerts: JSON.stringify(forecast.wasteAlerts),
        weatherImpact: forecast.weatherImpact ? JSON.stringify(forecast.weatherImpact) : null,
        eventImpact: forecast.eventImpact ? JSON.stringify(forecast.eventImpact) : null,
      },
      create: {
        restaurantId: forecast.restaurantId,
        date: forecast.date,
        predictedCovers: forecast.predictedCovers,
        confidenceLevel: forecast.confidenceLevel,
        topMovers: JSON.stringify(forecast.topMovers),
        wasteAlerts: JSON.stringify(forecast.wasteAlerts),
        weatherImpact: forecast.weatherImpact ? JSON.stringify(forecast.weatherImpact) : null,
        eventImpact: forecast.eventImpact ? JSON.stringify(forecast.eventImpact) : null,
      },
    });
  }

  /**
   * Generate limited forecast when insufficient data is available
   */
  private generateLimitedForecast(restaurantId: string, date: Date): DailyForecastResult {
    logger.warn(`Insufficient data for restaurant ${restaurantId}, generating limited forecast`);

    return {
      restaurantId,
      date,
      predictedCovers: 0,
      confidenceLevel: 0.1,
      topMovers: [],
      wasteAlerts: [],
      reasoning: [
        'Insufficient historical data for accurate prediction',
        'Please upload more POS data to improve forecast accuracy',
        'Consider manual input of typical daily covers for better predictions',
      ],
    };
  }

  /**
   * Get special date multiplier for holidays and events
   */
  private getSpecialDateMultiplier(date: Date): number {
    const month = date.getMonth();
    const day = date.getDate();

    // Major holidays that typically affect restaurant traffic
    const holidays = [
      { month: 0, day: 1, multiplier: 0.3 },   // New Year's Day
      { month: 1, day: 14, multiplier: 1.5 },  // Valentine's Day
      { month: 2, day: 17, multiplier: 1.3 },  // St. Patrick's Day (approximate)
      { month: 4, day: 12, multiplier: 1.8 },  // Mother's Day (approximate)
      { month: 5, day: 16, multiplier: 1.5 },  // Father's Day (approximate)
      { month: 6, day: 4, multiplier: 1.2 },   // July 4th
      { month: 9, day: 31, multiplier: 1.4 },  // Halloween
      { month: 10, day: 28, multiplier: 0.7 }, // Thanksgiving (approximate)
      { month: 11, day: 24, multiplier: 0.4 }, // Christmas Eve
      { month: 11, day: 25, multiplier: 0.2 }, // Christmas Day
      { month: 11, day: 31, multiplier: 1.6 }, // New Year's Eve
    ];

    const holiday = holidays.find(h => h.month === month && Math.abs(h.day - day) <= 1);
    return holiday ? holiday.multiplier : 1.0;
  }

  /**
   * Calculate average quantity for a specific item in a dataset
   */
  private calculateItemAverage(data: any[], itemName: string): number {
    let totalQuantity = 0;
    let dayCount = 0;

    data.forEach(record => {
      let dayQuantity = 0;
      record.orderItems.forEach((item: any) => {
        if (item.name === itemName) {
          dayQuantity += item.quantity;
        }
      });
      if (dayQuantity > 0) {
        totalQuantity += dayQuantity;
        dayCount++;
      }
    });

    return dayCount > 0 ? totalQuantity / dayCount : 0;
  }

  /**
   * Update forecast model with actual sales data for learning
   */
  async updateForecastModel(restaurantId: string, actualData: any): Promise<void> {
    // This would be where we implement machine learning model updates
    // For now, we'll just log the data for future ML implementation
    logger.info(`Updating forecast model for restaurant ${restaurantId} with actual data`, {
      date: actualData.date,
      actualCovers: actualData.covers,
      actualRevenue: actualData.revenue,
    });

    // In a full implementation, this would:
    // 1. Compare actual vs predicted values
    // 2. Calculate prediction accuracy
    // 3. Update model weights/parameters
    // 4. Store learning data for future model training
  }

  /**
   * Get existing forecast for a date
   */
  async getForecast(restaurantId: string, date: Date): Promise<DailyForecastResult | null> {
    const forecast = await this.prisma.dailyForecast.findUnique({
      where: {
        restaurantId_date: {
          restaurantId,
          date,
        },
      },
    });

    if (!forecast) {
      return null;
    }

    return {
      restaurantId: forecast.restaurantId,
      date: forecast.date,
      predictedCovers: forecast.predictedCovers,
      confidenceLevel: forecast.confidenceLevel,
      topMovers: JSON.parse(forecast.topMovers),
      wasteAlerts: JSON.parse(forecast.wasteAlerts),
      weatherImpact: forecast.weatherImpact ? JSON.parse(forecast.weatherImpact) : undefined,
      eventImpact: forecast.eventImpact ? JSON.parse(forecast.eventImpact) : undefined,
      reasoning: [], // Would need to be stored separately or regenerated
    };
  }
}