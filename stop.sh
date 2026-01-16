#!/bin/bash

# Resiliance FC - Stop Script
# This script stops the running Docker containers

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "==================================="
echo "  Resiliance FC - Stopping..."
echo "==================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed."
    exit 1
fi

# Check if container is running
if docker compose ps --status running 2>/dev/null | grep -q "resiliance-fc"; then
    echo "Stopping application..."
    docker compose down
    echo ""
    echo "Application stopped successfully."
else
    echo "Application is not running."
fi

echo ""
echo "==================================="
echo "  Done"
echo "==================================="
echo ""
echo "To start again, run:"
echo "  ./start.sh"
echo ""
