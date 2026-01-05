# Cloud-Native E-Commerce Deployment Guide

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Local Development Setup](#local-development-setup)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [CI/CD Pipeline](#ci-cd-pipeline)
6. [Monitoring and Scaling](#monitoring-and-scaling)
7. [Troubleshooting](#troubleshooting)

## Architecture Overview

This is a microservices-based e-commerce system with the following components:

- **Frontend**: React application
- **Auth Service**: JWT-based authentication
- **Orders Service**: Order management
- **Inventory Service**: Product inventory management
- **Notifications Service**: Email/SMS notifications
- **NGINX API Gateway**: Traffic routing and load balancing
- **MongoDB**: Database storage
- **Kubernetes**: Orchestration

## Prerequisites

### Local Development

- Node.js 18+
- Docker and Docker Compose
- MongoDB (for local development)

### Kubernetes Deployment

- Minikube or Kubernetes cluster
- kubectl
- Docker (for building images)

### Production Deployment

- Docker Hub account
- Kubernetes cluster with sufficient resources

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ecommerce-system
```

### 2. Set up Environment Variables

Create `.env` files in each service directory with the following:

**auth-service/.env:**

```
MONGODB_URI=mongodb://localhost:27017/authdb
JWT_SECRET=supersecretkey
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=superrefreshsecret
JWT_REFRESH_EXPIRE=30d
PORT=4000
```

**orders-service/.env:**

```
MONGODB_URI=mongodb://localhost:27017/ordersdb
JWT_SECRET=supersecretkey
INVENTORY_SERVICE_URL=http://localhost:4002
NOTIFICATIONS_SERVICE_URL=http://localhost:4003
PORT=4001
```

**inventory-service/.env:**

```
MONGODB_URI=mongodb://localhost:27017/inventorydb
JWT_SECRET=supersecretkey
NOTIFICATIONS_SERVICE_URL=http://localhost:4003
PORT=4002
```

**notifications-service/.env:**

```
MONGODB_URI=mongodb://localhost:27017/notificationsdb
JWT_SECRET=supersecretkey
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@ecommerce.com
PORT=4003
```

### 3. Run with Docker Compose

```bash
cd ecommerce-system
docker-compose up --build
```

### 4. Access the Services

- API Gateway: http://localhost
- Auth Service: http://localhost:4000
- Orders Service: http://localhost:4001
- Inventory Service: http://localhost:4002
- Notifications Service: http://localhost:4003

## Kubernetes Deployment

### 1. Using Minikube (Local Testing)

```bash
# Start Minikube
minikube start --cpus=4 --memory=8192 --disk-size=20g

# Enable required addons
minikube addons enable ingress
minikube addons enable metrics-server

# Create namespace
kubectl create namespace ecommerce-system

# Deploy MongoDB
kubectl apply -f k8s/mongodb-deployment.yaml -n ecommerce-system

# Apply ConfigMaps and Secrets
kubectl apply -f k8s/configmaps.yaml -n ecommerce-system
kubectl apply -f k8s/secrets.yaml -n ecommerce-system

# Deploy all services
kubectl apply -f k8s/auth-deployment.yaml -n ecommerce-system
kubectl apply -f k8s/orders-deployment.yaml -n ecommerce-system
kubectl apply -f k8s/inventory-deployment.yaml -n ecommerce-system
kubectl apply -f k8s/notifications-deployment.yaml -n ecommerce-system
kubectl apply -f k8s/nginx-deployment.yaml -n ecommerce-system

# Check deployment status
kubectl get pods,svc,deployments -n ecommerce-system
```

### 2. Using the Deployment Script

```bash
chmod +x scripts/minikube-deployment.sh
./scripts/minikube-deployment.sh
```

### 3. Building Docker Images

```bash
# Build and push images to Docker Hub
docker build -t ecommerce/auth-service:latest ./auth-service
docker build -t ecommerce/orders-service:latest ./orders-service
docker build -t ecommerce/inventory-service:latest ./inventory-service
docker build -t ecommerce/notifications-service:latest ./notifications-service
docker build -t ecommerce/nginx-gateway:latest ./nginx-gateway

# Push to Docker Hub
docker push ecommerce/auth-service:latest
docker push ecommerce/orders-service:latest
docker push ecommerce/inventory-service:latest
docker push ecommerce/notifications-service:latest
docker push ecommerce/nginx-gateway:latest
```

## CI/CD Pipeline

### GitHub Actions Configuration

The CI/CD pipeline is configured in `.github/workflows/ci-cd.yml` and includes:

1. **Testing**: Runs tests on all services
2. **Building**: Builds Docker images for each service
3. **Pushing**: Pushes images to Docker Hub
4. **Deploying**: Updates Kubernetes deployments

### Required GitHub Secrets

Add the following secrets to your GitHub repository:

- `DOCKER_USERNAME`: Docker Hub username
- `DOCKER_PASSWORD`: Docker Hub password
- `KUBE_CONFIG_DATA`: Base64 encoded Kubernetes config file

## Monitoring and Scaling

### Health Checks

All services include health check endpoints:

- `/health` endpoint on each service

### Scaling Services

```bash
# Scale a service
kubectl scale deployment auth-service --replicas=5 -n ecommerce-system

# Auto-scale based on CPU
kubectl autoscale deployment auth-service --cpu-percent=70 --min=2 --max=10 -n ecommerce-system
```

### Monitoring Commands

```bash
# View logs
kubectl logs -f deployment/auth-service -n ecommerce-system

# Monitor resources
kubectl top pods -n ecommerce-system

# View deployment status
kubectl get pods,svc,deployments -n ecommerce-system
```

## Troubleshooting

### Common Issues

1. **Services not connecting to MongoDB**

   - Check if MongoDB pods are running: `kubectl get pods -n ecommerce-system`
   - Verify connection strings in ConfigMaps and Secrets

2. **API Gateway not routing requests**

   - Check if services are accessible within the cluster
   - Verify NGINX configuration in `nginx.conf`

3. **JWT authentication failing**

   - Ensure all services use the same JWT secret
   - Check if the secret is correctly configured

4. **Docker build failures**
   - Verify all dependencies are correctly listed in `package.json`
   - Check for missing files referenced in Dockerfile

### Useful Commands

```bash
# Check all resources in namespace
kubectl get all -n ecommerce-system

# Describe a specific pod for details
kubectl describe pod <pod-name> -n ecommerce-system

# Exec into a pod for debugging
kubectl exec -it <pod-name> -n ecommerce-system -- sh

# Port forward to access services locally
kubectl port-forward service/nginx-gateway 8080:80 -n ecommerce-system
```

## API Endpoints

### Auth Service

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get token
- `GET /api/auth/profile` - Get user profile (requires auth)

### Orders Service

- `POST /api/orders` - Create a new order (requires auth)
- `GET /api/orders` - Get user's orders (requires auth)
- `GET /api/orders/:id` - Get specific order (requires auth)

### Inventory Service

- `GET /api/inventory` - Get all products
- `GET /api/inventory/:id` - Get specific product
- `POST /api/inventory` - Create new product (requires auth)
- `PUT /api/inventory/:id` - Update product (requires auth)

### Notifications Service

- `POST /api/notifications` - Create notification (requires auth)
- `GET /api/notifications` - Get user notifications (requires auth)
- `GET /api/notifications/unread` - Get unread notifications (requires auth)
