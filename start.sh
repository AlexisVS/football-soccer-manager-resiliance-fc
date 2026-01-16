#!/bin/bash

# Resiliance FC - Start Script
# This script starts the application using Docker

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "==================================="
echo "  Resiliance FC - Starting..."
echo "==================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if we're in the right directory
if [[ ! -f "docker-compose.yml" ]]; then
    echo "Error: docker-compose.yml not found. Please run this script from the project root."
    exit 1
fi

# Check if container is already running
if docker compose ps --status running 2>/dev/null | grep -q "resiliance-fc"; then
    echo "Application is already running."
    echo ""
    echo "Use ./stop.sh to stop it first, or check logs with:"
    echo "  docker compose logs -f"
    exit 0
fi

# Check if image exists, if not build it
if ! docker images | grep -q "football-soccer-manager-resiliance-fc-app"; then
    echo "Docker image not found. Building..."
    docker compose build
    echo ""
fi

# Start the application
echo "Starting application..."
docker compose up -d --build

echo ""
echo "==================================="
echo "  Resiliance FC - Started!"
echo "==================================="
echo ""
echo "Application: http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  View logs:    docker compose logs -f"
echo "  Stop:         ./stop.sh"
echo "  Shell:        docker compose exec app sh"
echo ""

# Show initial logs
echo "Recent logs:"
echo "---"
sleep 3
docker compose logs --tail 20
