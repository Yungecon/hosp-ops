// Database types and interfaces for IOT platform
import { Prisma, PrismaClient } from '@prisma/client';

// Re-export Prisma enums for convenience
export {
  UserRole,
  POSStatus,
  VendorConnectionType,
  VendorConnectionStatus,
  SpecialType,
  AlertSeverity,
} from '@prisma/client';

// Type aliases for Prisma model types
export type Restaurant = Prisma.RestaurantGetPayload<{}>;
export type User = Prisma.UserGetPayload<{}>;
export type BrandProfile = Prisma.BrandProfileGetPayload<{}>;
export type POSIntegration = Prisma.POSIntegrationGetPayload<{}>;
export type VendorConnection = Prisma.VendorConnectionGetPayload<{}>;
export type POSData = Prisma.POSDataGetPayload<{}>;
export type DailyForecast = Prisma.DailyForecastGetPayload<{}>;
export type VendorOffer = Prisma.VendorOfferGetPayload<{}>;
export type Recipe = Prisma.RecipeGetPayload<{}>;

// Extended types with relations
export type RestaurantWithRelations = Prisma.RestaurantGetPayload<{
  include: {
    users: true;
    brandProfile: true;
    posIntegration: true;
    vendorConnections: true;
  };
}>;

export type UserWithRestaurant = Prisma.UserGetPayload<{
  include: {
    restaurant: true;
  };
}>;

// Input types for creating/updating records
export type CreateRestaurantInput = Prisma.RestaurantCreateInput;
export type UpdateRestaurantInput = Prisma.RestaurantUpdateInput;
export type CreateUserInput = Prisma.UserCreateInput;
export type UpdateUserInput = Prisma.UserUpdateInput;
export type CreateBrandProfileInput = Prisma.BrandProfileCreateInput;
export type UpdateBrandProfileInput = Prisma.BrandProfileUpdateInput;

// Business logic types
export interface Location {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface SourcingPreference {
  type: 'local' | 'organic' | 'sustainable' | 'fair_trade';
  priority: 'required' | 'preferred' | 'optional';
  radius?: number; // for local sourcing
}

export interface QualityStandard {
  category: string;
  requirements: string[];
  certifications?: string[];
}

export interface AllergenPolicy {
  allergen: string;
  policy: 'avoid' | 'accommodate' | 'highlight';
  crossContaminationRisk: 'high' | 'medium' | 'low';
}

export interface OrderItem {
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  modifiers?: string[];
  category?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  predictedQuantity?: number;
  confidence?: number;
}

export interface WasteAlert {
  ingredient: string;
  quantity: number;
  unit: string;
  expirationDate: Date;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  recommendation: string;
}

export interface WeatherImpact {
  condition: string;
  temperature: number;
  precipitation: number;
  coverAdjustment: number;
  confidence: number;
}

export interface EventImpact {
  eventName: string;
  eventType: string;
  distance: number;
  expectedAttendance: number;
  coverAdjustment: number;
  confidence: number;
}

export interface VendorItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  availability?: string;
  specifications?: Record<string, any>;
}

export interface RecipeIngredient {
  ingredientId: string;
  name: string;
  quantity: number;
  unit: string;
  cost: number;
  isOptional?: boolean;
}

export interface EmailContent {
  from: string;
  subject: string;
  body: string;
  receivedAt: Date;
  attachments?: string[];
}

// Validation schemas using Joi (to be implemented)
export interface ValidationSchemas {
  restaurant: any;
  user: any;
  brandProfile: any;
  posData: any;
  dailyForecast: any;
  vendorOffer: any;
  recipe: any;
}

// Database connection and transaction types
export type DatabaseTransaction = Prisma.TransactionClient;
export type DatabaseClient = PrismaClient;