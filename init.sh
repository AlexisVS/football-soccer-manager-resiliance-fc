#!/bin/bash

# Resiliance FC - Initialization Script
# This script sets up the project for first-time use

set -e

echo "==================================="
echo "  Resiliance FC - Initialization"
echo "==================================="
echo ""

# Check Node.js version
NODE_VERSION=$(node -v 2>/dev/null || echo "not found")
if [[ "$NODE_VERSION" == "not found" ]]; then
    echo "Error: Node.js is not installed. Please install Node.js >= 20.0.0"
    exit 1
fi

echo "Node.js version: $NODE_VERSION"

# Check if we're in the right directory
if [[ ! -f "package.json" ]]; then
    echo "Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install

# Build shared types
echo ""
echo "Building shared types..."
npm run build -w shared

# Run database migrations
echo ""
echo "Running database migrations..."
npm run db:migrate -w backend

# Seed database with demo data
echo ""
echo "Seeding database with demo data..."
npm run seed -w backend

echo ""
echo "==================================="
echo "  Initialization Complete!"
echo "==================================="
echo ""
echo "To start the application, run:"
echo "  ./start.sh"
echo ""
echo "Or manually with:"
echo "  npm run dev"
echo ""
