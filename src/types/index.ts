// Core type definitions for the IOT platform

export interface Restaurant {
  id: string;
  name: string;
  location: Location;
  brandProfile: BrandProfile;
  posIntegration?: POSIntegration;
  vendorConnections: VendorConnection[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Location {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
}

export interface BrandProfile {
  cuisineType: string[];
  dietaryRestrictions: string[];
  sourcingPreferences: SourcingPreference[];
  priceRange: PriceRange;
  qualityStandards: QualityStandard[];
  allergenPolicies: AllergenPolicy[];
}

export interface SourcingPreference {
  type: 'local' | 'organic' | 'sustainable' | 'fair-trade';
  priority: 'required' | 'preferred' | 'acceptable';
}

export interface PriceRange {
  min: number;
  max: number;
  currency: string;
}

export interface QualityStandard {
  category: string;
  requirements: string[];
}

export interface AllergenPolicy {
  allergen: string;
  policy: 'strict-avoidance' | 'cross-contamination-ok' | 'not-applicable';
}

export interface POSIntegration {
  provider: string;
  apiKey?: string;
  webhookUrl?: string;
  lastSync?: Date;
  status: 'active' | 'inactive' | 'error';
}

export interface VendorConnection {
  vendorId: string;
  vendorName: string;
  connectionType: 'email' | 'api' | 'manual';
  credentials?: Record<string, string>;
  status: 'active' | 'inactive';
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  restaurantId: string;
  role: 'owner' | 'manager' | 'staff';
  firstName: string;
  lastName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}