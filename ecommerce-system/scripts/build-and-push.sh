#!/bin/bash

# Script to build and push Docker images for all services

set -e  # Exit on any error

echo "Building and pushing Docker images for E-Commerce Microservices..."

# Build and tag images
echo "Building Auth Service image..."
docker build -t ecommerce/auth-service:latest ./auth-service
echo "Auth Service image built successfully"

echo "Building Orders Service image..."
docker build -t ecommerce/orders-service:latest ./orders-service
echo "Orders Service image built successfully"

echo "Building Inventory Service image..."
docker build -t ecommerce/inventory-service:latest ./inventory-service
echo "Inventory Service image built successfully"

echo "Building Notifications Service image..."
docker build -t ecommerce/notifications-service:latest ./notifications-service
echo "Notifications Service image built successfully"

echo "Building NGINX Gateway image..."
docker build -t ecommerce/nginx-gateway:latest ./nginx-gateway
echo "NGINX Gateway image built successfully"

# Push images to Docker Hub
echo "Pushing images to Docker Hub..."

echo "Pushing Auth Service..."
docker push ecommerce/auth-service:latest

echo "Pushing Orders Service..."
docker push ecommerce/orders-service:latest

echo "Pushing Inventory Service..."
docker push ecommerce/inventory-service:latest

echo "Pushing Notifications Service..."
docker push ecommerce/notifications-service:latest

echo "Pushing NGINX Gateway..."
docker push ecommerce/nginx-gateway:latest

echo "All images pushed successfully!"
echo "Images are now available on Docker Hub as ecommerce/<service-name>:latest"