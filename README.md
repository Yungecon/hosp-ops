# IOT (Independent Operator Toolkit)

AI-powered virtual GM/Operations assistant designed specifically for independent restaurant operators.

## Overview

IOT provides daily decision support through intelligent forecasting, vendor communication parsing, and brand-aligned recommendations. The platform evolves through three phases: V1 (MVP) focuses on daily decision support, V2 becomes a full Ops + Finance Co-Pilot, and V3 transforms into a complete restaurant ecosystem platform.

## Features (V1 MVP)

- **Forecasting & Demand Prediction**: Daily cover predictions and dish performance analysis
- **Brand Profile Management**: Maintain restaurant identity and operational standards
- **Vendor Intelligence**: Automated parsing of vendor communications and specials
- **Risk Management**: Proactive identification of operational risks and waste
- **Daily Briefings**: Comprehensive morning digest with actionable insights
- **Location Intelligence**: Weather and local event impact analysis

## Tech Stack

- **Backend**: Node.js/TypeScript, Express.js
- **Database**: PostgreSQL
- **Cache**: Redis
- **Authentication**: JWT
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ftot-ai-gm-assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the database and Redis**
   ```bash
   docker-compose up -d postgres redis
   ```

5. **Run database migrations** (if any)
   ```bash
   # Database is automatically initialized via Docker init scripts
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3000`

### Development Tools (Optional)

Start additional development tools:
```bash
# Start pgAdmin (PostgreSQL management) and Redis Commander
docker-compose --profile tools up -d
```

- pgAdmin: http://localhost:8080 (admin@ftot.local / admin)
- Redis Commander: http://localhost:8081

## API Endpoints

### Health Check
- `GET /api/v1/health` - System health status

### Core API
- `GET /api/v1/` - API information

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

### Project Structure

```
src/
├── config/          # Configuration files (database, redis)
├── middleware/      # Express middleware (auth, validation, error handling)
├── routes/          # API route definitions
├── services/        # Business logic services
├── models/          # Data models and database interactions
├── types/           # TypeScript type definitions
├── utils/           # Utility functions and helpers
└── index.ts         # Application entry point
```

### Database

The application uses PostgreSQL with the following key tables:
- `restaurants` - Restaurant information and location
- `users` - User accounts and authentication
- `brand_profiles` - Restaurant brand identity and preferences
- `pos_integrations` - POS system connections
- `vendor_connections` - Vendor communication channels

### Environment Variables

Key environment variables (see `.env.example`):
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)
- `DB_*` - Database connection settings
- `REDIS_*` - Redis connection settings
- `JWT_SECRET` - JWT signing secret

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode during development:
```bash
npm run test:watch
```

## Docker

### Development with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Build

```bash
# Build production image
docker build -t ftot-api .

# Run production container
docker run -p 3000:3000 --env-file .env ftot-api
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.