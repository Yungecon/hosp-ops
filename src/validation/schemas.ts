import Joi from 'joi';
import { UserRole, POSStatus, VendorConnectionType, VendorConnectionStatus, SpecialType } from '../types/database';

// Common validation patterns
const uuidSchema = Joi.string().uuid({ version: 'uuidv4' });
const emailSchema = Joi.string().email().max(255);
const nameSchema = Joi.string().min(1).max(255).trim();
const phoneSchema = Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).min(10).max(20);
const currencySchema = Joi.string().length(3).uppercase();
const priceSchema = Joi.number().precision(2).min(0);

// Location validation
const locationSchema = Joi.object({
  address: Joi.string().required().max(500),
  city: Joi.string().required().max(100),
  state: Joi.string().required().max(50),
  zipCode: Joi.string().required().max(20),
  latitude: Joi.number().min(-90).max(90).precision(8),
  longitude: Joi.number().min(-180).max(180).precision(8),
});

// Restaurant validation
export const restaurantSchema = Joi.object({
  id: uuidSchema,
  name: nameSchema.required(),
  address: Joi.string().required().max(500),
  city: Joi.string().required().max(100),
  state: Joi.string().required().max(50),
  zipCode: Joi.string().required().max(20),
  latitude: Joi.number().min(-90).max(90).precision(8),
  longitude: Joi.number().min(-180).max(180).precision(8),
});

export const createRestaurantSchema = restaurantSchema.fork(['id'], (schema) => schema.forbidden());
export const updateRestaurantSchema = restaurantSchema.fork(
  ['id'], (schema) => schema.forbidden()
).fork(
  ['name', 'address', 'city', 'state', 'zipCode'],
  (schema) => schema.optional()
);

// User validation
export const userSchema = Joi.object({
  id: uuidSchema,
  email: emailSchema.required(),
  passwordHash: Joi.string().required(),
  restaurantId: uuidSchema.required(),
  role: Joi.string().valid(...Object.values(UserRole)).default(UserRole.STAFF),
  firstName: Joi.string().required().min(1).max(100).trim(),
  lastName: Joi.string().required().min(1).max(100).trim(),
});

export const createUserSchema = userSchema.fork(['id', 'passwordHash', 'restaurantId'], (schema) => schema.forbidden()).keys({
  password: Joi.string().min(8).max(128).required()
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .message('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
});

export const updateUserSchema = userSchema.fork(['id', 'passwordHash', 'restaurantId'], (schema) => schema.forbidden()).fork(
  ['email', 'firstName', 'lastName'],
  (schema) => schema.optional()
).keys({
  password: Joi.string().min(8).max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .message('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
});

// Brand Profile validation
const sourcingPreferenceSchema = Joi.object({
  type: Joi.string().valid('local', 'organic', 'sustainable', 'fair_trade').required(),
  priority: Joi.string().valid('required', 'preferred', 'optional').required(),
  radius: Joi.number().min(0).max(500), // radius in miles for local sourcing
});

const qualityStandardSchema = Joi.object({
  category: Joi.string().required().max(100),
  requirements: Joi.array().items(Joi.string().max(200)).min(1).required(),
  certifications: Joi.array().items(Joi.string().max(100)),
});

const allergenPolicySchema = Joi.object({
  allergen: Joi.string().required().max(50),
  policy: Joi.string().valid('avoid', 'accommodate', 'highlight').required(),
  crossContaminationRisk: Joi.string().valid('high', 'medium', 'low').required(),
});

export const brandProfileSchema = Joi.object({
  id: uuidSchema,
  restaurantId: uuidSchema.required(),
  cuisineTypes: Joi.array().items(Joi.string().max(50)).min(1).required(),
  dietaryRestrictions: Joi.array().items(Joi.string().max(50)),
  sourcingPreferences: Joi.array().items(sourcingPreferenceSchema),
  priceRangeMin: priceSchema,
  priceRangeMax: priceSchema,
  priceRangeCurrency: currencySchema.default('USD'),
  qualityStandards: Joi.array().items(qualityStandardSchema),
  allergenPolicies: Joi.array().items(allergenPolicySchema),
}).custom((value, helpers) => {
  // Validate that priceRangeMax >= priceRangeMin
  if (value.priceRangeMin && value.priceRangeMax && value.priceRangeMax < value.priceRangeMin) {
    return helpers.error('any.invalid', { message: 'Price range maximum must be greater than or equal to minimum' });
  }
  return value;
});

export const createBrandProfileSchema = brandProfileSchema.fork(['id'], (schema) => schema.forbidden());
export const updateBrandProfileSchema = brandProfileSchema.fork(['id', 'restaurantId'], (schema) => schema.forbidden()).fork(
  ['cuisineTypes'],
  (schema) => schema.optional()
);

// POS Integration validation
export const posIntegrationSchema = Joi.object({
  id: uuidSchema,
  restaurantId: uuidSchema.required(),
  provider: Joi.string().required().max(100),
  apiKey: Joi.string().max(500),
  webhookUrl: Joi.string().uri().max(500),
  lastSync: Joi.date(),
  status: Joi.string().valid(...Object.values(POSStatus)).default(POSStatus.INACTIVE),
});

export const createPOSIntegrationSchema = posIntegrationSchema.fork(['id', 'lastSync'], (schema) => schema.forbidden());
export const updatePOSIntegrationSchema = posIntegrationSchema.fork(['id', 'restaurantId'], (schema) => schema.forbidden()).fork(
  ['provider'],
  (schema) => schema.optional()
);

// Vendor Connection validation
export const vendorConnectionSchema = Joi.object({
  id: uuidSchema,
  restaurantId: uuidSchema.required(),
  vendorName: nameSchema.required(),
  connectionType: Joi.string().valid(...Object.values(VendorConnectionType)).required(),
  credentials: Joi.object().unknown(true),
  status: Joi.string().valid(...Object.values(VendorConnectionStatus)).default(VendorConnectionStatus.INACTIVE),
});

export const createVendorConnectionSchema = vendorConnectionSchema.fork(['id'], (schema) => schema.forbidden());
export const updateVendorConnectionSchema = vendorConnectionSchema.fork(['id', 'restaurantId'], (schema) => schema.forbidden()).fork(
  ['vendorName', 'connectionType'],
  (schema) => schema.optional()
);

// POS Data validation
const orderItemSchema = Joi.object({
  itemId: Joi.string().required(),
  name: Joi.string().required().max(255),
  quantity: Joi.number().integer().min(1).required(),
  unitPrice: priceSchema.required(),
  totalPrice: priceSchema.required(),
  modifiers: Joi.array().items(Joi.string().max(100)),
  category: Joi.string().max(100),
});

export const posDataSchema = Joi.object({
  id: uuidSchema,
  restaurantId: uuidSchema.required(),
  timestamp: Joi.date().required(),
  orderItems: Joi.array().items(orderItemSchema).min(1).required(),
  totalAmount: priceSchema.required(),
  customerCount: Joi.number().integer().min(1).required(),
  paymentMethod: Joi.string().required().max(50),
});

export const createPOSDataSchema = posDataSchema.fork(['id'], (schema) => schema.forbidden());

// Daily Forecast validation
const menuItemSchema = Joi.object({
  id: Joi.string().required(),
  name: Joi.string().required().max(255),
  category: Joi.string().required().max(100),
  price: priceSchema.required(),
  predictedQuantity: Joi.number().integer().min(0),
  confidence: Joi.number().min(0).max(1),
});

const wasteAlertSchema = Joi.object({
  ingredient: Joi.string().required().max(255),
  quantity: Joi.number().min(0).required(),
  unit: Joi.string().required().max(20),
  expirationDate: Joi.date().required(),
  severity: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').required(),
  recommendation: Joi.string().required().max(500),
});

const weatherImpactSchema = Joi.object({
  condition: Joi.string().required().max(50),
  temperature: Joi.number().required(),
  precipitation: Joi.number().min(0).required(),
  coverAdjustment: Joi.number().required(),
  confidence: Joi.number().min(0).max(1).required(),
});

const eventImpactSchema = Joi.object({
  eventName: Joi.string().required().max(255),
  eventType: Joi.string().required().max(100),
  distance: Joi.number().min(0).required(),
  expectedAttendance: Joi.number().integer().min(0).required(),
  coverAdjustment: Joi.number().required(),
  confidence: Joi.number().min(0).max(1).required(),
});

export const dailyForecastSchema = Joi.object({
  id: uuidSchema,
  restaurantId: uuidSchema.required(),
  date: Joi.date().required(),
  predictedCovers: Joi.number().integer().min(0).required(),
  confidenceLevel: Joi.number().min(0).max(1).required(),
  topMovers: Joi.array().items(menuItemSchema).required(),
  wasteAlerts: Joi.array().items(wasteAlertSchema).required(),
  weatherImpact: weatherImpactSchema,
  eventImpact: Joi.array().items(eventImpactSchema),
});

export const createDailyForecastSchema = dailyForecastSchema.fork(['id'], (schema) => schema.forbidden());
export const updateDailyForecastSchema = dailyForecastSchema.fork(['id', 'restaurantId', 'date'], (schema) => schema.forbidden()).fork(
  ['predictedCovers', 'confidenceLevel', 'topMovers', 'wasteAlerts'],
  (schema) => schema.optional()
);

// Vendor Offer validation
const vendorItemSchema = Joi.object({
  id: Joi.string().required(),
  name: Joi.string().required().max(255),
  category: Joi.string().required().max(100),
  unit: Joi.string().required().max(20),
  price: priceSchema.required(),
  originalPrice: priceSchema,
  discount: Joi.number().min(0).max(100),
  availability: Joi.string().max(100),
  specifications: Joi.object().unknown(true),
});

const emailContentSchema = Joi.object({
  from: emailSchema.required(),
  subject: Joi.string().required().max(500),
  body: Joi.string().required(),
  receivedAt: Joi.date().required(),
  attachments: Joi.array().items(Joi.string()),
});

export const vendorOfferSchema = Joi.object({
  id: uuidSchema,
  restaurantId: uuidSchema.required(),
  vendorId: Joi.string().required().max(255),
  vendorName: nameSchema.required(),
  items: Joi.array().items(vendorItemSchema).min(1).required(),
  specialType: Joi.string().valid(...Object.values(SpecialType)).required(),
  validUntil: Joi.date(),
  terms: Joi.string().max(1000),
  parsedFrom: emailContentSchema,
});

export const createVendorOfferSchema = vendorOfferSchema.fork(['id'], (schema) => schema.forbidden());
export const updateVendorOfferSchema = vendorOfferSchema.fork(['id', 'restaurantId'], (schema) => schema.forbidden()).fork(
  ['vendorId', 'vendorName', 'items', 'specialType'],
  (schema) => schema.optional()
);

// Recipe validation
const recipeIngredientSchema = Joi.object({
  ingredientId: Joi.string().required(),
  name: Joi.string().required().max(255),
  quantity: Joi.number().min(0).required(),
  unit: Joi.string().required().max(20),
  cost: priceSchema.required(),
  isOptional: Joi.boolean().default(false),
});

export const recipeSchema = Joi.object({
  id: uuidSchema,
  restaurantId: uuidSchema.required(),
  name: nameSchema.required(),
  ingredients: Joi.array().items(recipeIngredientSchema).min(1).required(),
  costPerServing: priceSchema.required(),
  allergens: Joi.array().items(Joi.string().max(50)),
  category: Joi.string().required().max(100),
});

export const createRecipeSchema = recipeSchema.fork(['id'], (schema) => schema.forbidden());
export const updateRecipeSchema = recipeSchema.fork(['id', 'restaurantId'], (schema) => schema.forbidden()).fork(
  ['name', 'ingredients', 'costPerServing', 'category'],
  (schema) => schema.optional()
);

// Export all schemas for easy access
export const validationSchemas = {
  restaurant: restaurantSchema,
  createRestaurant: createRestaurantSchema,
  updateRestaurant: updateRestaurantSchema,
  user: userSchema,
  createUser: createUserSchema,
  updateUser: updateUserSchema,
  brandProfile: brandProfileSchema,
  createBrandProfile: createBrandProfileSchema,
  updateBrandProfile: updateBrandProfileSchema,
  posIntegration: posIntegrationSchema,
  createPOSIntegration: createPOSIntegrationSchema,
  updatePOSIntegration: updatePOSIntegrationSchema,
  vendorConnection: vendorConnectionSchema,
  createVendorConnection: createVendorConnectionSchema,
  updateVendorConnection: updateVendorConnectionSchema,
  posData: posDataSchema,
  createPOSData: createPOSDataSchema,
  dailyForecast: dailyForecastSchema,
  createDailyForecast: createDailyForecastSchema,
  updateDailyForecast: updateDailyForecastSchema,
  vendorOffer: vendorOfferSchema,
  createVendorOffer: createVendorOfferSchema,
  updateVendorOffer: updateVendorOfferSchema,
  recipe: recipeSchema,
  createRecipe: createRecipeSchema,
  updateRecipe: updateRecipeSchema,
};