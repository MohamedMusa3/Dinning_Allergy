const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await mongoose.connection.collection('users').deleteMany({});
});

const validUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  password: 'password123',
  country: 'United States',
  allergies: ['peanuts', 'shellfish'],
};

describe('Authentication Endpoints', () => {
  describe('POST /api/users', () => {
    test('should register a new user successfully', async () => {
      const response = await request(app).post('/api/users').send(validUser);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message', 'User registered successfully');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', validUser.email);
      expect(response.body.user).toHaveProperty('firstName', validUser.firstName);
      expect(response.body.user).toHaveProperty('country', validUser.country);
      expect(response.body.user).toHaveProperty('allergies');
      expect(response.body.user).not.toHaveProperty('password');
    });

    test('should reject registration with existing email', async () => {
      await request(app).post('/api/users').send(validUser);
      const response = await request(app).post('/api/users').send(validUser);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Email already exists');
    });

    test('should validate required fields', async () => {
      const response = await request(app).post('/api/users').send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should validate email format', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ ...validUser, email: 'invalid-email' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should validate password strength', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ ...validUser, password: 'weak' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/users/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/users').send(validUser);
    });

    test('should login successfully with valid credentials', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({ email: validUser.email, password: validUser.password });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', validUser.email);
    });

    test('should reject login with invalid password', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({ email: validUser.email, password: 'wrongpassword' });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });

    test('should reject login with non-existent email', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({ email: 'nonexistent@example.com', password: validUser.password });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });
  });
});