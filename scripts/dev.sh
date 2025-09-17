#!/bin/bash

# IOT Development Server Script
# This script starts both the backend API and frontend React app

echo "🚀 Starting IOT Development Environment..."

# Function to kill background processes on exit
cleanup() {
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

# Set up trap to cleanup on script exit
trap cleanup SIGINT SIGTERM EXIT

# Start backend server
echo "📡 Starting backend API server..."
cd "$(dirname "$0")/.."
npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend server
echo "🎨 Starting frontend React app..."
cd frontend
npm start &
FRONTEND_PID=$!

echo "✅ Development environment ready!"
echo "📡 Backend API: http://localhost:3001"
echo "🎨 Frontend App: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for both processes
wait