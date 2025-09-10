#!/bin/bash

echo "🔄 Restarting development server..."

# Kill any existing processes
pkill -f "vite\|node" 2>/dev/null || true

# Clear Vite cache
rm -rf node_modules/.vite 2>/dev/null || true

# Wait a moment
sleep 2

# Start server with increased memory
echo "🚀 Starting server with increased memory..."
NODE_OPTIONS="--max-old-space-size=4096" npm run dev
