# Technology Stack

## Backend
- **Runtime**: Node.js 18+ with TypeScript
- **Framework**: Express.js
- **Database**: SQLite (development) / PostgreSQL (production)
- **ORM**: Prisma
- **Cache**: Redis
- **Authentication**: JWT with bcryptjs
- **Job Queue**: Bull (Redis-based)
- **Logging**: Winston
- **Validation**: Joi

## Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI, Heroicons
- **HTTP Client**: Axios
- **Build Tool**: Create React App

## Development & Testing
- **Testing**: Jest with ts-jest
- **Linting**: ESLint with TypeScript rules
- **Type Checking**: TypeScript strict mode
- **Dev Server**: ts-node-dev with hot reload

## Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database Tools**: pgAdmin, Prisma Studio
- **Cache Management**: Redis Commander

## Common Commands

### Development
```bash
npm run dev              # Start backend dev server
npm run frontend:start   # Start frontend dev server
npm run dev:full         # Start full stack (use ./scripts/dev.sh)
```

### Database
```bash
npm run db:generate      # Generate Prisma client
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed database with test data
npm run db:reset         # Reset database (destructive)
npm run db:studio        # Open Prisma Studio
```

### Testing & Quality
```bash
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
```

### Build & Deploy
```bash
npm run build            # Build for production
npm start                # Start production server
docker-compose up -d     # Start all services
```

## Code Style
- Strict TypeScript with no implicit any
- ESLint with TypeScript rules
- Prefer const over let, no var
- Use path aliases (@/* for src/*)
- Comprehensive error handling with Winston logging