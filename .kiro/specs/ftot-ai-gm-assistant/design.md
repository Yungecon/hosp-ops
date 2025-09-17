# Design Document

## Overview

IOT (Independent Operator Toolkit) is designed as a cloud-native, AI-powered platform that serves as a virtual GM/Operations assistant for independent restaurant operators. The system follows a microservices architecture with clear separation of concerns, enabling scalable development from MVP through the full ecosystem vision.

The platform operates on a data-driven approach, ingesting information from multiple sources (POS systems, vendor communications, weather APIs, local event feeds) and applying machine learning models to generate actionable insights delivered through a daily briefing system.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "External Data Sources"
        POS[POS Systems]
        EMAIL[Vendor Emails]
        WEATHER[Weather APIs]
        EVENTS[Event APIs]
        BANK[Banking APIs]
    end
    
    subgraph "IOT Platform"
        subgraph "Data Ingestion Layer"
            INGEST[Data Ingestion Service]
            PARSER[Email Parser Service]
            CONNECTOR[POS Connector Service]
        end
        
        subgraph "Core Services"
            FORECAST[Forecasting Engine]
            BRAND[Brand Profile Service]
            VENDOR[Vendor Intelligence Service]
            LOCATION[Location Intelligence Service]
            BRIEFING[Daily Briefing Generator]
        end
        
        subgraph "Data Layer"
            DB[(Primary Database)]
            CACHE[(Redis Cache)]
            ML_STORE[(ML Model Store)]
        end
        
        subgraph "AI/ML Layer"
            DEMAND_MODEL[Demand Prediction Model]
            NLP[NLP Processing]
            RECOMMENDATION[Recommendation Engine]
        end
    end
    
    subgraph "User Interfaces"
        WEB[Web Dashboard]
        MOBILE[Mobile App]
        EMAIL_OUT[Email Delivery]
    end
    
    POS --> CONNECTOR
    EMAIL --> PARSER
    WEATHER --> INGEST
    EVENTS --> INGEST
    BANK --> INGEST
    
    CONNECTOR --> DB
    PARSER --> VENDOR
    INGEST --> DB
    
    FORECAST --> DEMAND_MODEL
    VENDOR --> NLP
    BRIEFING --> RECOMMENDATION
    
    DB --> CACHE
    CACHE --> WEB
    CACHE --> MOBILE
    BRIEFING --> EMAIL_OUT
```

### Technology Stack

**Backend Services:**
- Node.js/TypeScript for API services
- Python for ML/AI components
- PostgreSQL for primary data storage
- Redis for caching and session management
- Docker containers for service deployment

**AI/ML Components:**
- TensorFlow/PyTorch for demand forecasting models
- OpenAI GPT for natural language processing
- scikit-learn for recommendation algorithms
- Pandas/NumPy for data processing

**Infrastructure:**
- AWS/GCP cloud platform
- Kubernetes for container orchestration
- API Gateway for service routing
- CloudWatch/Prometheus for monitoring

## Components and Interfaces

### Core Services

#### 1. Data Ingestion Service
**Purpose:** Centralized data collection and normalization from external sources

**Key Methods:**
```typescript
interface DataIngestionService {
  ingestPOSData(restaurantId: string, data: POSData[]): Promise<void>
  ingestWeatherData(location: Location): Promise<WeatherData>
  ingestEventData(location: Location, dateRange: DateRange): Promise<EventData[]>
  validateAndNormalize(data: any, schema: DataSchema): Promise<NormalizedData>
}
```

#### 2. Forecasting Engine
**Purpose:** Generate demand predictions and cover forecasts

**Key Methods:**
```typescript
interface ForecastingEngine {
  generateDailyForecast(restaurantId: string, date: Date): Promise<DailyForecast>
  predictTopMovers(restaurantId: string, date: Date): Promise<MenuItem[]>
  identifyWasteRisks(restaurantId: string): Promise<WasteAlert[]>
  updateForecastModel(restaurantId: string, actualData: ActualSales): Promise<void>
}
```

#### 3. Brand Profile Service
**Purpose:** Manage restaurant brand identity and filtering logic

**Key Methods:**
```typescript
interface BrandProfileService {
  createProfile(restaurantId: string, profile: BrandProfile): Promise<void>
  validateRecommendation(recommendation: Recommendation, profile: BrandProfile): Promise<boolean>
  updateProfile(restaurantId: string, updates: Partial<BrandProfile>): Promise<void>
  getFilteredRecommendations(recommendations: Recommendation[], profile: BrandProfile): Promise<Recommendation[]>
}
```

#### 4. Vendor Intelligence Service
**Purpose:** Parse vendor communications and match to restaurant needs

**Key Methods:**
```typescript
interface VendorIntelligenceService {
  parseVendorEmail(email: EmailContent): Promise<VendorOffer[]>
  matchToRecipes(offers: VendorOffer[], recipes: Recipe[]): Promise<VendorMatch[]>
  evaluateOffer(offer: VendorOffer, brandProfile: BrandProfile): Promise<OfferEvaluation>
  trackPriceChanges(vendorId: string, items: VendorItem[]): Promise<PriceAlert[]>
}
```

#### 5. Daily Briefing Generator
**Purpose:** Compile and format daily operational briefings

**Key Methods:**
```typescript
interface DailyBriefingGenerator {
  generateBriefing(restaurantId: string, date: Date): Promise<DailyBriefing>
  formatForDelivery(briefing: DailyBriefing, format: 'email' | 'app'): Promise<FormattedBriefing>
  trackEngagement(briefingId: string, engagement: EngagementData): Promise<void>
  customizeBriefing(restaurantId: string, preferences: BriefingPreferences): Promise<void>
}
```

## Data Models

### Core Entities

#### Restaurant Profile
```typescript
interface Restaurant {
  id: string
  name: string
  location: Location
  brandProfile: BrandProfile
  posIntegration: POSIntegration
  vendorConnections: VendorConnection[]
  createdAt: Date
  updatedAt: Date
}

interface BrandProfile {
  cuisineType: string[]
  dietaryRestrictions: string[]
  sourcingPreferences: SourcingPreference[]
  priceRange: PriceRange
  qualityStandards: QualityStandard[]
  allergenPolicies: AllergenPolicy[]
}
```

#### Sales and Forecasting Data
```typescript
interface POSData {
  restaurantId: string
  timestamp: Date
  orderItems: OrderItem[]
  totalAmount: number
  customerCount: number
  paymentMethod: string
}

interface DailyForecast {
  restaurantId: string
  date: Date
  predictedCovers: number
  confidenceLevel: number
  topMovers: MenuItem[]
  wasteAlerts: WasteAlert[]
  weatherImpact: WeatherImpact
  eventImpact: EventImpact[]
}
```

#### Vendor and Inventory Data
```typescript
interface VendorOffer {
  vendorId: string
  items: VendorItem[]
  specialType: 'discount' | 'special' | 'price_change'
  validUntil: Date
  terms: string
  parsedFrom: EmailContent
}

interface Recipe {
  id: string
  restaurantId: string
  name: string
  ingredients: RecipeIngredient[]
  costPerServing: number
  allergens: string[]
  category: string
}
```

#### Daily Briefing Structure
```typescript
interface DailyBriefing {
  id: string
  restaurantId: string
  date: Date
  sections: {
    forecast: ForecastSection
    vendorAlerts: VendorSection
    prepRecommendations: PrepSection
    locationIntelligence: LocationSection
    financePulse: FinanceSection
  }
  priority: 'low' | 'medium' | 'high'
  deliveryStatus: DeliveryStatus
}
```

## Error Handling

### Error Categories and Strategies

#### 1. Data Integration Errors
- **POS Connection Failures:** Graceful degradation with cached data and user notification
- **Vendor Email Parsing Errors:** Log for manual review, continue with available data
- **Weather/Event API Failures:** Use cached data with staleness indicators

#### 2. ML Model Errors
- **Prediction Failures:** Fall back to historical averages with confidence warnings
- **Model Training Errors:** Alert development team, continue with existing model
- **Data Quality Issues:** Flag problematic data, request operator verification

#### 3. User Experience Errors
- **Briefing Generation Failures:** Send simplified briefing with error notification
- **Delivery Failures:** Retry with exponential backoff, provide alternative access methods
- **Authentication Issues:** Clear error messages with recovery instructions

### Error Response Format
```typescript
interface ErrorResponse {
  code: string
  message: string
  severity: 'info' | 'warning' | 'error' | 'critical'
  context: Record<string, any>
  suggestedActions: string[]
  timestamp: Date
}
```

## Testing Strategy

### Unit Testing
- **Service Layer:** Mock external dependencies, test business logic
- **Data Models:** Validate schema constraints and relationships
- **ML Components:** Test with known datasets and expected outcomes
- **API Endpoints:** Test request/response handling and validation

### Integration Testing
- **POS Integration:** Test with sandbox POS systems
- **Email Parsing:** Test with sample vendor emails
- **Weather/Event APIs:** Test with mock API responses
- **Database Operations:** Test with test database instances

### End-to-End Testing
- **Daily Briefing Flow:** Complete workflow from data ingestion to delivery
- **User Onboarding:** Full setup process with test restaurant data
- **Recommendation Pipeline:** From vendor offer to filtered recommendation

### Performance Testing
- **Load Testing:** Simulate multiple restaurants generating briefings simultaneously
- **Data Processing:** Test with large volumes of POS and vendor data
- **ML Model Performance:** Measure prediction accuracy and response times
- **API Response Times:** Ensure sub-second response for user-facing endpoints

### Testing Tools
- **Unit Tests:** Jest (Node.js), pytest (Python)
- **Integration Tests:** Supertest for API testing
- **E2E Tests:** Playwright for web interface testing
- **Performance Tests:** Artillery for load testing
- **ML Testing:** Custom validation frameworks for model accuracy

## Security and Privacy

### Data Protection
- **Encryption:** AES-256 for data at rest, TLS 1.3 for data in transit
- **Access Control:** Role-based permissions with principle of least privilege
- **Data Retention:** Configurable retention policies per data type
- **Audit Logging:** Comprehensive logging of all data access and modifications

### API Security
- **Authentication:** JWT tokens with refresh mechanism
- **Rate Limiting:** Per-user and per-endpoint rate limits
- **Input Validation:** Strict validation of all incoming data
- **CORS Configuration:** Restrictive CORS policies for web interfaces

### Compliance Considerations
- **PCI DSS:** For handling payment-related data from POS systems
- **GDPR/CCPA:** For guest preference data in V3
- **SOC 2:** For overall platform security and availability
- **Restaurant Industry Standards:** Compliance with food service data handling requirements## V2 Des
ign Extensions (Ops + Finance Co-Pilot)

### Additional Services for V2

#### Accounting Integration Service
```typescript
interface AccountingService {
  parseInvoice(invoice: InvoiceDocument): Promise<ParsedInvoice>
  categorizeExpense(expense: Expense, rules: CategorizationRules): Promise<CategorizedExpense>
  reconcileTransaction(transaction: BankTransaction, invoices: Invoice[]): Promise<ReconciliationResult>
  generatePLSnapshot(restaurantId: string, period: DateRange): Promise<PLReport>
}
```

#### Menu Costing Engine
```typescript
interface MenuCostingEngine {
  calculateItemCost(recipe: Recipe, currentPricing: VendorPricing[]): Promise<ItemCost>
  trackMarginChanges(restaurantId: string): Promise<MarginAlert[]>
  suggestPriceAdjustments(item: MenuItem, targetMargin: number): Promise<PricingSuggestion[]>
  optimizeMenu(menu: Menu, constraints: OptimizationConstraints): Promise<MenuOptimization>
}
```

#### Prep Automation Service
```typescript
interface PrepAutomationService {
  generatePrepList(forecast: DailyForecast, recipes: Recipe[]): Promise<PrepList>
  createFOHMaterials(menu: Menu, specials: Special[]): Promise<FOHMaterials>
  optimizePrepSchedule(prepTasks: PrepTask[], staffSchedule: StaffSchedule): Promise<OptimizedSchedule>
}
```

### V2 Data Model Extensions

#### Financial Data Models
```typescript
interface Invoice {
  id: string
  vendorId: string
  restaurantId: string
  items: InvoiceItem[]
  totalAmount: number
  dueDate: Date
  category: ExpenseCategory
  status: 'pending' | 'paid' | 'overdue'
}

interface PLReport {
  restaurantId: string
  period: DateRange
  revenue: RevenueBreakdown
  expenses: ExpenseBreakdown
  grossProfit: number
  netProfit: number
  keyMetrics: FinancialMetrics
}
```

## V3 Design Extensions (Full Restaurant Ecosystem)

### Additional Services for V3

#### FOH Voice Assistant Service
```typescript
interface FOHVoiceService {
  processVoiceQuery(query: VoiceInput): Promise<VoiceResponse>
  updateMenuKnowledge(menu: Menu, updates: MenuUpdate[]): Promise<void>
  generateUpsellSuggestions(orderContext: OrderContext): Promise<UpsellSuggestion[]>
  handleAllergenInquiry(inquiry: AllergenInquiry): Promise<AllergenResponse>
}
```

#### Guest Loyalty Service
```typescript
interface GuestLoyaltyService {
  createGuestProfile(guestData: GuestData, consent: ConsentData): Promise<GuestProfile>
  trackDiningHistory(guestId: string, visit: DiningVisit): Promise<void>
  generatePersonalizedRecommendations(guestId: string, menu: Menu): Promise<PersonalizedRecommendation[]>
  handlePrivacyRequest(request: PrivacyRequest): Promise<PrivacyResponse>
}
```

#### Vendor Marketplace Service
```typescript
interface VendorMarketplaceService {
  listAvailableProducts(location: Location, filters: ProductFilters): Promise<MarketplaceProduct[]>
  placeOrder(order: VendorOrder): Promise<OrderConfirmation>
  trackDelivery(orderId: string): Promise<DeliveryStatus>
  negotiateTerms(vendorId: string, terms: NegotiationTerms): Promise<NegotiationResult>
}
```

#### Marketing Automation Service
```typescript
interface MarketingAutomationService {
  generateSocialContent(context: MarketingContext): Promise<SocialContent>
  createEmailCampaign(campaign: CampaignData): Promise<EmailCampaign>
  analyzeMarketingPerformance(campaignId: string): Promise<MarketingAnalytics>
  schedulePromotion(promotion: PromotionData): Promise<ScheduledPromotion>
}
```

## Deployment Architecture

### MVP Deployment (V1)
```mermaid
graph TB
    subgraph "AWS Cloud"
        subgraph "Application Layer"
            ALB[Application Load Balancer]
            ECS[ECS Fargate Containers]
        end
        
        subgraph "Data Layer"
            RDS[(RDS PostgreSQL)]
            REDIS[(ElastiCache Redis)]
            S3[(S3 Storage)]
        end
        
        subgraph "ML/AI Layer"
            SAGEMAKER[SageMaker Models]
            LAMBDA[Lambda Functions]
        end
        
        subgraph "External Services"
            SES[SES Email]
            SNS[SNS Notifications]
        end
    end
    
    ALB --> ECS
    ECS --> RDS
    ECS --> REDIS
    ECS --> S3
    ECS --> SAGEMAKER
    ECS --> LAMBDA
    LAMBDA --> SES
    ECS --> SNS
```

### Scaling Considerations

#### Horizontal Scaling
- **Stateless Services:** All core services designed for horizontal scaling
- **Database Sharding:** Partition by restaurant_id for multi-tenant scaling
- **Cache Distribution:** Redis cluster for distributed caching
- **ML Model Serving:** Auto-scaling model endpoints based on demand

#### Performance Optimization
- **CDN Integration:** CloudFront for static assets and API caching
- **Database Optimization:** Read replicas for reporting queries
- **Async Processing:** Queue-based processing for non-real-time operations
- **Connection Pooling:** Efficient database connection management

## Migration and Versioning Strategy

### API Versioning
- **Semantic Versioning:** Major.Minor.Patch versioning for all APIs
- **Backward Compatibility:** Maintain compatibility for at least 2 major versions
- **Deprecation Policy:** 6-month notice for breaking changes
- **Feature Flags:** Gradual rollout of new features

### Data Migration
- **Schema Evolution:** Database migration scripts with rollback capability
- **Zero-Downtime Deployments:** Blue-green deployment strategy
- **Data Validation:** Comprehensive validation during migration processes
- **Rollback Procedures:** Automated rollback for failed deployments

### Feature Rollout Strategy
- **Phased Rollout:** Gradual feature release to percentage of users
- **A/B Testing:** Compare feature performance across user segments
- **Monitoring and Alerts:** Real-time monitoring of feature adoption and performance
- **Feedback Integration:** User feedback collection and analysis for feature refinement