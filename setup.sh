#!/bin/bash

# Premium Writing Application - Setup Script
# This script helps you set up the application quickly

set -e

echo "========================================="
echo "Premium Writing Application Setup"
echo "========================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed."
    echo "Please install Docker from: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed."
    echo "Please install Docker Compose from: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Please edit the .env file and add your Google OAuth credentials!"
    echo ""
    echo "To get Google OAuth credentials:"
    echo "1. Go to https://console.cloud.google.com/"
    echo "2. Create a new project"
    echo "3. Enable Google+ API"
    echo "4. Create OAuth 2.0 credentials"
    echo "5. Add authorized redirect URIs:"
    echo "   - http://localhost:3000/auth/callback/google"
    echo "   - http://localhost:8000/api/auth/google/callback"
    echo "6. Copy Client ID and Client Secret to .env file"
    echo ""
    read -p "Press Enter after you've updated the .env file..."
else
    echo "✅ .env file already exists"
fi

echo ""
echo "🚀 Building and starting the application..."
echo ""

# Build and start containers
docker-compose up --build -d

echo ""
echo "========================================="
echo "✅ Application is starting up!"
echo "========================================="
echo ""
echo "Please wait about 30 seconds for all services to initialize..."
echo ""
echo "Access points:"
echo "  - Frontend:  http://localhost:3000"
echo "  - Backend:   http://localhost:8000"
echo "  - API Docs:  http://localhost:8000/api/docs"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""
echo "To stop the application:"
echo "  docker-compose down"
echo ""
echo "========================================="
