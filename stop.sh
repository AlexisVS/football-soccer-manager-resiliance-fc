#!/bin/bash

# Resiliance FC - Stop Script
# This script stops the running application

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_FILE="$SCRIPT_DIR/.resiliance-fc.pid"

echo "==================================="
echo "  Resiliance FC - Stopping..."
echo "==================================="
echo ""

# Function to kill process and children
kill_process_tree() {
    local pid=$1
    local children=$(pgrep -P "$pid" 2>/dev/null)

    for child in $children; do
        kill_process_tree "$child"
    done

    if kill -0 "$pid" 2>/dev/null; then
        kill "$pid" 2>/dev/null
        echo "Stopped process: $pid"
    fi
}

# Check PID file
if [[ -f "$PID_FILE" ]]; then
    PID=$(cat "$PID_FILE")

    if kill -0 "$PID" 2>/dev/null; then
        echo "Stopping application (PID: $PID)..."
        kill_process_tree "$PID"
        rm -f "$PID_FILE"
        echo ""
        echo "Application stopped successfully."
    else
        echo "Process not running (stale PID file)."
        rm -f "$PID_FILE"
    fi
else
    echo "No PID file found."
    echo ""
    echo "Checking for running processes on ports 3000 and 5173..."

    # Try to find and kill processes on the default ports
    BACKEND_PID=$(lsof -ti:3000 2>/dev/null || true)
    FRONTEND_PID=$(lsof -ti:5173 2>/dev/null || true)

    if [[ -n "$BACKEND_PID" ]]; then
        echo "Stopping backend on port 3000 (PID: $BACKEND_PID)..."
        kill "$BACKEND_PID" 2>/dev/null || true
    fi

    if [[ -n "$FRONTEND_PID" ]]; then
        echo "Stopping frontend on port 5173 (PID: $FRONTEND_PID)..."
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi

    if [[ -z "$BACKEND_PID" && -z "$FRONTEND_PID" ]]; then
        echo "No running processes found."
    else
        echo ""
        echo "Processes stopped."
    fi
fi

echo ""
echo "==================================="
echo "  Done"
echo "==================================="
