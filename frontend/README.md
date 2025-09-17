# IOT Frontend

This is the React frontend for the IOT (Independent Operator Toolkit) application.

## Features

- **Authentication System**: Login and registration with validation
- **Restaurant Onboarding**: Multi-step registration process with brand profile setup
- **Dashboard**: Main dashboard with navigation and overview cards
- **Responsive Design**: Mobile-first design using Tailwind CSS
- **TypeScript**: Full type safety throughout the application

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The app will open at [http://localhost:3000](http://localhost:3000).

### Backend Integration

The frontend is configured to proxy API requests to the backend server running on port 3001. Make sure the backend server is running before testing the authentication features.

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (one-way operation)

## Project Structure

```
src/
├── components/          # Reusable UI components
├── contexts/           # React contexts (Auth, etc.)
├── pages/              # Page components
├── services/           # API services and utilities
├── types/              # TypeScript type definitions
├── App.tsx             # Main app component
└── index.tsx           # App entry point
```

## Authentication Flow

1. **Login**: Users can log in with email/password
2. **Registration**: Multi-step process for restaurant and user setup
3. **Onboarding**: Guided setup for POS integration and brand profile
4. **Dashboard**: Main application interface

## API Integration

The frontend communicates with the backend API using axios with automatic token management:

- Automatic token attachment to requests
- Token refresh on expiration
- Redirect to login on authentication failure

## Styling

The application uses Tailwind CSS for styling with a custom design system:

- Primary color: Blue (#3b82f6)
- Typography: Inter font family
- Responsive breakpoints for mobile/tablet/desktop
- Custom component classes for buttons and forms