#!/bin/bash

# Minikube deployment script for E-Commerce Microservices

set -e  # Exit on any error

echo "Starting Minikube deployment for E-Commerce Microservices..."

# Start Minikube with sufficient resources
echo "Starting Minikube cluster..."
minikube start --cpus=4 --memory=8192 --disk-size=20g

# Enable required Minikube addons
echo "Enabling Minikube addons..."
minikube addons enable ingress
minikube addons enable metrics-server
minikube addons enable dashboard

# Create namespace
echo "Creating namespace..."
kubectl create namespace ecommerce-system || true

# Apply MongoDB deployment
echo "Deploying MongoDB..."
kubectl apply -f k8s/mongodb-deployment.yaml -n ecommerce-system

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to be ready..."
kubectl wait --for=condition=ready pod -l app=mongodb -n ecommerce-system --timeout=180s

# Apply ConfigMaps and Secrets
echo "Applying ConfigMaps and Secrets..."
kubectl apply -f k8s/configmaps.yaml -n ecommerce-system
kubectl apply -f k8s/secrets.yaml -n ecommerce-system

# Apply service deployments
echo "Deploying microservices..."

# Auth service
kubectl apply -f k8s/auth-deployment.yaml -n ecommerce-system
echo "Auth service deployed"

# Orders service
kubectl apply -f k8s/orders-deployment.yaml -n ecommerce-system
echo "Orders service deployed"

# Inventory service
kubectl apply -f k8s/inventory-deployment.yaml -n ecommerce-system
echo "Inventory service deployed"

# Notifications service
kubectl apply -f k8s/notifications-deployment.yaml -n ecommerce-system
echo "Notifications service deployed"

# NGINX Gateway
kubectl apply -f k8s/nginx-deployment.yaml -n ecommerce-system
echo "NGINX Gateway deployed"

# Wait for all deployments to be ready
echo "Waiting for all deployments to be ready..."
kubectl wait --for=condition=ready pod -l app=auth-service -n ecommerce-system --timeout=180s
kubectl wait --for=condition=ready pod -l app=orders-service -n ecommerce-system --timeout=180s
kubectl wait --for=condition=ready pod -l app=inventory-service -n ecommerce-system --timeout=180s
kubectl wait --for=condition=ready pod -l app=notifications-service -n ecommerce-system --timeout=180s
kubectl wait --for=condition=ready pod -l app=nginx-gateway -n ecommerce-system --timeout=180s

# Get the external IP for the NGINX Gateway
echo "Getting external IP for the API Gateway..."
kubectl get service nginx-gateway -n ecommerce-system

echo "Minikube deployment completed successfully!"
echo "Access the API Gateway at: http://$(minikube ip)"

echo "To view the Kubernetes dashboard, run: minikube dashboard"
echo "To access the cluster, run: kubectl config use-context minikube"

# Show deployment status
echo "Current deployment status:"
kubectl get pods,svc,deployments -n ecommerce-system