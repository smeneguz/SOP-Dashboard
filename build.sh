#!/bin/bash
set -e

echo "=== SOP Dashboard Build Script ==="

# Vai alla root del progetto
cd "$(dirname "$0")"

echo "Building frontend..."
cd app/frontend
npm run build

echo "Copying frontend build to backend www directory..."
rm -rf ../backend-go/www
cp -r dist ../backend-go/www

echo "Building backend..."
cd ../backend-go
CGO_ENABLED=0 go build -ldflags "-s -w" -o dashboard ./cmd/dashboard

echo "Setting up data directories..."
cd ../../
mkdir -p data/meta
mkdir -p data/farm-media

echo "=== Build completed successfully ==="
echo "Binary: app/backend-go/dashboard"
echo "Static files: app/backend-go/www/"
echo "Config: data/config/farm.json"
echo "Media: data/farm-media/"

echo ""
echo "To run in development:"
echo "  cd app/backend-go && ./dashboard"
echo ""
echo "For production, set environment variables:"
echo "  export FARM_CONFIG_PATH=/opt/dashboard/data/config/farm.json"
echo "  export FARM_MEDIA_PATH=/opt/dashboard/data/farm-media"
