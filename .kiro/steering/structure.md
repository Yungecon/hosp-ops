# Project Structure

## Root Level Organization
```
├── src/                 # Backend source code
├── frontend/            # React frontend application
├── prisma/              # Database schema and migrations
├── database/            # Database initialization scripts
├── scripts/             # Development and deployment scripts
├── logs/                # Application logs
└── dist/                # Compiled backend code
```

## Backend Structure (`src/`)
```
src/
├── config/              # Configuration files (database, redis, prisma)
├── middleware/          # Express middleware (auth, validation, error handling)
├── routes/              # API route definitions and controllers
├── services/            # Business logic and external integrations
├── types/               # TypeScript type definitions
├── utils/               # Utility functions and helpers
├── validation/          # Joi validation schemas
├── __tests__/           # Test files
├── app.ts               # Express app configuration
└── index.ts             # Application entry point
```

## Frontend Structure (`frontend/src/`)
```
frontend/src/
├── contexts/            # React contexts (AuthContext)
├── pages/               # Page components (Login, Dashboard, etc.)
├── services/            # API client and external services
├── App.tsx              # Main app component with routing
└── index.tsx            # React app entry point
```

## Key Architectural Patterns

### Service Layer Pattern
- Business logic isolated in `src/services/`
- Services handle external integrations (POS, email, forecasting)
- Clean separation between routes and business logic

### Middleware Pattern
- Authentication, validation, and error handling as Express middleware
- Centralized error handling with Winston logging
- Request validation using Joi schemas

### Database Layer
- Prisma ORM for type-safe database operations
- Schema-first approach with migrations
- Separate initialization scripts for Docker

### Job Queue Pattern
- Bull queues for background processing
- Redis-backed job management
- Graceful shutdown handling

## Configuration Management
- Environment-based configuration (`.env` files)
- Separate configs for database, Redis, and Prisma
- Docker Compose for local development infrastructure

## Testing Strategy
- Jest with ts-jest for TypeScript support
- Test files co-located in `src/__tests__/`
- Comprehensive test coverage for services and routes

## API Versioning
- Versioned API routes (`/api/v1/`)
- Configurable API version via environment variables