const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../server');
const Order = require('../models/Order');

// Mock the Order model for testing
jest.mock('../models/Order', () => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
  create: jest.fn(),
}));

describe('Orders Service API', () => {
  beforeAll(async () => {
    // Connect to a test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test_orders_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/orders', () => {
    it('should create a new order with valid token', async () => {
      const token = jwt.sign({ userId: 'userId' }, process.env.JWT_SECRET || 'fallback_secret');

      const mockOrder = {
        _id: 'orderId',
        userId: 'userId',
        items: [{ productId: 'productId', name: 'Test Product', price: 10, quantity: 2 }],
        totalAmount: 20,
        shippingAddress: { address: '123 Main St', city: 'Anytown', state: 'ST', zipCode: '12345', country: 'USA' },
        paymentMethod: 'credit_card',
        save: jest.fn().mockResolvedValue(true),
      };

      // Mock successful inventory checks and updates
      jest.mock('axios', () => ({
        get: jest.fn().mockResolvedValue({ data: { quantity: 10 } }),
        put: jest.fn().mockResolvedValue({}),
        post: jest.fn().mockResolvedValue({}),
      }));

      Order.mockImplementation(() => mockOrder);

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({
          items: [{ productId: 'productId', name: 'Test Product', price: 10, quantity: 2 }],
          totalAmount: 20,
          shippingAddress: { address: '123 Main St', city: 'Anytown', state: 'ST', zipCode: '12345', country: 'USA' },
          paymentMethod: 'credit_card',
        })
        .expect(201);

      expect(response.body).toHaveProperty('_id');
      expect(response.body.userId).toBe('userId');
    });

    it('should return 400 if inventory check fails', async () => {
      const token = jwt.sign({ userId: 'userId' }, process.env.JWT_SECRET || 'fallback_secret');

      // Mock inventory service returning insufficient quantity
      jest.mock('axios', () => ({
        get: jest.fn().mockResolvedValue({ data: { quantity: 1 } }),
        put: jest.fn(),
        post: jest.fn(),
      }));

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({
          items: [{ productId: 'productId', name: 'Test Product', price: 10, quantity: 5 }],
          totalAmount: 50,
          shippingAddress: { address: '123 Main St', city: 'Anytown', state: 'ST', zipCode: '12345', country: 'USA' },
          paymentMethod: 'credit_card',
        })
        .expect(400);

      expect(response.body.error).toContain('Insufficient inventory');
    });

    it('should return 401 without valid token', async () => {
      await request(app)
        .post('/api/orders')
        .expect(401);
    });
  });

  describe('GET /api/orders', () => {
    it('should return user orders with valid token', async () => {
      const token = jwt.sign({ userId: 'userId' }, process.env.JWT_SECRET || 'fallback_secret');

      const mockOrders = [
        {
          _id: 'orderId1',
          userId: 'userId',
          items: [{ name: 'Test Product', price: 10, quantity: 2 }],
          totalAmount: 20,
          status: 'pending',
        }
      ];

      Order.find.mockResolvedValue(mockOrders);

      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('userId', 'userId');
    });

    it('should return 401 without valid token', async () => {
      await request(app)
        .get('/api/orders')
        .expect(401);
    });
  });

  describe('GET /api/orders/:id', () => {
    it('should return specific order with valid token', async () => {
      const token = jwt.sign({ userId: 'userId' }, process.env.JWT_SECRET || 'fallback_secret');

      const mockOrder = {
        _id: 'orderId',
        userId: 'userId',
        items: [{ name: 'Test Product', price: 10, quantity: 2 }],
        totalAmount: 20,
        status: 'pending',
      };

      Order.findOne.mockResolvedValue(mockOrder);

      const response = await request(app)
        .get('/api/orders/orderId')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('_id', 'orderId');
      expect(response.body.userId).toBe('userId');
    });

    it('should return 404 for non-existent order', async () => {
      const token = jwt.sign({ userId: 'userId' }, process.env.JWT_SECRET || 'fallback_secret');

      Order.findOne.mockResolvedValue(null);

      await request(app)
        .get('/api/orders/nonexistentId')
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it('should return 401 without valid token', async () => {
      await request(app)
        .get('/api/orders/orderId')
        .expect(401);
    });
  });
});