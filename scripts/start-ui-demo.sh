#!/bin/bash

# IOT UI Milestone Demo Startup Script
echo "🎉 Starting IOT UI Milestone Demo!"
echo "=================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

# Install backend dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

# Install frontend dependencies if needed
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Start the backend in the background
echo "🚀 Starting backend server..."
npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start the frontend
echo "🎨 Starting frontend dashboard..."
cd frontend
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ IOT Demo is starting up!"
echo "=================================="
echo "🔗 Frontend: http://localhost:3000"
echo "🔗 Backend API: http://localhost:3001"
echo ""
echo "📋 Demo Features to Try:"
echo "  1. Upload sample POS data (CSV/JSON)"
echo "  2. Generate AI-powered forecasts"
echo "  3. View vendor offers and savings"
echo "  4. Monitor system health and job queues"
echo "  5. Use quick actions for instant results"
echo ""
echo "🛑 To stop the demo, press Ctrl+C"
echo ""

# Wait for user to stop
wait $FRONTEND_PID
kill $BACKEND_PID 2>/dev/null

echo "👋 Demo stopped. Thanks for exploring IOT!"