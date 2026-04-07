#!/bin/bash
echo "🌊 Starting AquaTrack..."
echo ""
echo "Starting backend on port 5000..."
cd backend && npm install --silent && npm start &
echo ""
echo "Starting frontend on port 3000..."
cd ../frontend && npm install --silent && npm start
