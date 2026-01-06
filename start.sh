#!/bin/bash

# Resiliance FC - Start Script
# This script starts both the backend and frontend servers

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_FILE="$SCRIPT_DIR/.resiliance-fc.pid"

echo "==================================="
echo "  Resiliance FC - Starting..."
echo "==================================="
echo ""

# Check if already running
if [[ -f "$PID_FILE" ]]; then
    OLD_PID=$(cat "$PID_FILE")
    if kill -0 "$OLD_PID" 2>/dev/null; then
        echo "Application is already running (PID: $OLD_PID)"
        echo "Use ./stop.sh to stop it first."
        exit 1
    else
        rm -f "$PID_FILE"
    fi
fi

# Check if we're in the right directory
if [[ ! -f "package.json" ]]; then
    echo "Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Check if node_modules exists
if [[ ! -d "node_modules" ]]; then
    echo "Dependencies not installed. Running init script first..."
    ./init.sh
fi

# Start the application
echo "Starting backend and frontend..."
npm run dev &
APP_PID=$!

# Save PID
echo $APP_PID > "$PID_FILE"

echo ""
echo "==================================="
echo "  Resiliance FC - Started!"
echo "==================================="
echo ""
echo "Backend:  http://localhost:3000"
echo "Frontend: http://localhost:5173"
echo ""
echo "Process PID: $APP_PID"
echo ""
echo "To stop the application, run:"
echo "  ./stop.sh"
echo ""
echo "Or press Ctrl+C to stop."
echo ""

# Wait for the process
wait $APP_PID
