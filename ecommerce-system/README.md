# Cloud-Native E-Commerce Order & Inventory Management System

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
- **Docker**: Containerization
- **GitHub Actions**: CI/CD pipeline

## System Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │────│  NGINX Gateway   │────│  Auth Service   │
│   (React)       │    │                  │    │ (JWT)           │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
                      ┌──────────────────┐    ┌─────────────────┐
                      │  Microservices   │────│  Orders Service │
                      │      Mesh        │    │                 │
                      ├──────────────────┤    └─────────────────┘
                      │                  │    ┌─────────────────┐
                      │                  │────│ Inventory Serv. │
                      │                  │    │                 │
                      └──────────────────┘    └─────────────────┘
                                │               ┌─────────────────┐
                                ▼               │ Notifications   │
                      ┌──────────────────┐──────│ Service         │
                      │    Database      │      │                 │
                      │    Cluster       │      └─────────────────┘
                      └──────────────────┘
                              │
                              ▼
                         ┌─────────────┐
                         │   MongoDB   │
                         │   Cluster   │
                         └─────────────┘
```

## Directory Structure

```
ecommerce-system/
├── frontend/                 # React frontend application
├── auth-service/             # Authentication service
├── orders-service/           # Order management service
├── inventory-service/        # Inventory management service
├── notifications-service/    # Notification service
├── nginx-gateway/            # NGINX configuration
├── k8s/                      # Kubernetes deployment files
├── scripts/                  # Utility scripts
└── README.md                 # This file
```

## Tech Stack

- **Frontend**: React, JavaScript/TypeScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **API Gateway**: NGINX
- **Containerization**: Docker
- **Orchestration**: Kubernetes
- **CI/CD**: GitHub Actions
- **Local Deployment**: Minikube

## Services

### Frontend (React)

- User interface for e-commerce operations
- Communicates with backend services through API Gateway
- Implements authentication and authorization

### Auth Service

- User authentication and authorization
- JWT token generation and validation
- User registration and login

### Orders Service

- Order creation, retrieval, and management
- Integration with inventory for stock checking
- Order status tracking

### Inventory Service

- Product catalog management
- Stock level tracking
- Product availability checking

### Notifications Service

- Email and SMS notifications
- Order status updates
- Inventory alerts

### NGINX API Gateway

- Request routing to appropriate services
- Load balancing
- SSL termination
- Rate limiting

## Deployment Architecture

- Kubernetes cluster with multiple replicas for high availability
- MongoDB replica set for data redundancy
- Service discovery and load balancing
- Health checks and auto-scaling
- Secrets management for sensitive data
