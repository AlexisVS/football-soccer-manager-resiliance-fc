#!/bin/bash

# Resiliance FC - Initialization Script
# This script builds the Docker image and initializes the application

set -e

echo "==================================="
echo "  Resiliance FC - Initialization"
echo "==================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if docker compose is available
if ! docker compose version &> /dev/null; then
    echo "Error: Docker Compose is not available. Please install Docker Compose."
    exit 1
fi

echo "Docker version: $(docker --version)"
echo "Docker Compose version: $(docker compose version --short)"
echo ""

# Check if we're in the right directory
if [[ ! -f "docker-compose.yml" ]]; then
    echo "Error: docker-compose.yml not found. Please run this script from the project root."
    exit 1
fi

# Build the Docker image
echo "Building Docker image..."
docker compose build

echo ""
echo "==================================="
echo "  Initialization Complete!"
echo "==================================="
echo ""
echo "To start the application, run:"
echo "  ./start.sh"
echo ""
echo "The application will be available at:"
echo "  http://localhost:3000"
echo ""
