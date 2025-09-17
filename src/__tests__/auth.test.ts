import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../app';
import { prisma } from '../config/prisma';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

// Mock environment variables
process.env.JWT_SECRET = 'test-jwt-secret';

describe('Authentication API', () => {
  beforeEach(async () => {
    // Clean up database before each test
    await prisma.brandProfile.deleteMany();
    await prisma.user.deleteMany();
    await prisma.restaurant.deleteMany();
  });

  afterAll(async () => {
    // Clean up and disconnect
    await prisma.brandProfile.deleteMany();
    await prisma.user.deleteMany();
    await prisma.restaurant.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new restaurant and owner successfully', async () => {
      const registrationData = {
        restaurant: {
          name: 'Test Restaurant',
          address: '123 Test St',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345',
          latitude: 37.7749,
          longitude: -122.4194,
        },
        user: {
          email: 'owner@test.com',
          password: 'TestPassword123',
          firstName: 'John',
          lastName: 'Doe',
        },
        brandProfile: {
          cuisineTypes: ['Italian', 'Mediterranean'],
          dietaryRestrictions: ['vegetarian-friendly'],
          priceRangeMin: 15.00,
          priceRangeMax: 45.00,
        },
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(registrationData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.restaurant.name).toBe('Test Restaurant');
      expect(response.body.data.user.email).toBe('owner@test.com');
      expect(response.body.data.user.role).toBe('OWNER');
      expect(response.body.data.brandProfile).toBeTruthy();

      // Verify data was saved to database
      const savedUser = await prisma.user.findUnique({
        where: { email: 'owner@test.com' },
        include: { restaurant: true },
      });
      expect(savedUser).toBeTruthy();
      expect(savedUser!.restaurant.name).toBe('Test Restaurant');
    });

    it('should reject registration with invalid email', async () => {
      const registrationData = {
        restaurant: {
          name: 'Test Restaurant',
          address: '123 Test St',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345',
        },
        user: {
          email: 'invalid-email',
          password: 'TestPassword123',
          firstName: 'John',
          lastName: 'Doe',
        },
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(registrationData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('validation error');
    });

    it('should reject registration with weak password', async () => {
      const registrationData = {
        restaurant: {
          name: 'Test Restaurant',
          address: '123 Test St',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345',
        },
        user: {
          email: 'owner@test.com',
          password: 'weak',
          firstName: 'John',
          lastName: 'Doe',
        },
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(registrationData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('validation error');
    });

    it('should reject registration with duplicate email', async () => {
      // Create a user first
      const hashedPassword = await bcrypt.hash('TestPassword123', 12);
      const restaurant = await prisma.restaurant.create({
        data: {
          name: 'Existing Restaurant',
          address: '456 Existing St',
          city: 'Existing City',
          state: 'CA',
          zipCode: '54321',
        },
      });

      await prisma.user.create({
        data: {
          email: 'owner@test.com',
          passwordHash: hashedPassword,
          restaurantId: restaurant.id,
          role: 'OWNER',
          firstName: 'Existing',
          lastName: 'User',
        },
      });

      const registrationData = {
        restaurant: {
          name: 'Test Restaurant',
          address: '123 Test St',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345',
        },
        user: {
          email: 'owner@test.com',
          password: 'TestPassword123',
          firstName: 'John',
          lastName: 'Doe',
        },
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(registrationData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('User with this email already exists');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      // Create test restaurant and user
      const hashedPassword = await bcrypt.hash('TestPassword123', 12);
      const restaurant = await prisma.restaurant.create({
        data: {
          name: 'Test Restaurant',
          address: '123 Test St',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345',
        },
      });

      await prisma.user.create({
        data: {
          email: 'owner@test.com',
          passwordHash: hashedPassword,
          restaurantId: restaurant.id,
          role: 'OWNER',
          firstName: 'John',
          lastName: 'Doe',
        },
      });
    });

    it('should login successfully with valid credentials', async () => {
      const loginData = {
        email: 'owner@test.com',
        password: 'TestPassword123',
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeTruthy();
      expect(response.body.data.refreshToken).toBeTruthy();
      expect(response.body.data.user.email).toBe('owner@test.com');
      expect(response.body.data.user.role).toBe('OWNER');

      // Verify token is valid
      const decoded = jwt.verify(response.body.data.token, process.env.JWT_SECRET!) as any;
      expect(decoded.email).toBe('owner@test.com');
    });

    it('should reject login with invalid email', async () => {
      const loginData = {
        email: 'nonexistent@test.com',
        password: 'TestPassword123',
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid credentials');
    });

    it('should reject login with invalid password', async () => {
      const loginData = {
        email: 'owner@test.com',
        password: 'WrongPassword',
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid credentials');
    });

    it('should reject login with missing credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Email and password are required');
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    let refreshToken: string;

    beforeEach(async () => {
      // Create test restaurant and user
      const hashedPassword = await bcrypt.hash('TestPassword123', 12);
      const restaurant = await prisma.restaurant.create({
        data: {
          name: 'Test Restaurant',
          address: '123 Test St',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345',
        },
      });

      const user = await prisma.user.create({
        data: {
          email: 'owner@test.com',
          passwordHash: hashedPassword,
          restaurantId: restaurant.id,
          role: 'OWNER',
          firstName: 'John',
          lastName: 'Doe',
        },
      });

      // Generate refresh token
      refreshToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
    });

    it('should refresh token successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeTruthy();

      // Verify new token is valid
      const decoded = jwt.verify(response.body.data.token, process.env.JWT_SECRET!) as any;
      expect(decoded.email).toBe('owner@test.com');
    });

    it('should reject invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid or expired refresh token');
    });

    it('should reject missing refresh token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Refresh token required');
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let authToken: string;

    beforeEach(async () => {
      // Create test restaurant and user
      const hashedPassword = await bcrypt.hash('TestPassword123', 12);
      const restaurant = await prisma.restaurant.create({
        data: {
          name: 'Test Restaurant',
          address: '123 Test St',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345',
        },
      });

      const user = await prisma.user.create({
        data: {
          email: 'owner@test.com',
          passwordHash: hashedPassword,
          restaurantId: restaurant.id,
          role: 'OWNER',
          firstName: 'John',
          lastName: 'Doe',
        },
      });

      // Generate auth token
      authToken = jwt.sign(
        {
          id: user.id,
          email: user.email,
          restaurantId: user.restaurantId,
          role: user.role,
        },
        process.env.JWT_SECRET!,
        { expiresIn: '24h' }
      );
    });

    it('should get user profile successfully', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe('owner@test.com');
      expect(response.body.data.firstName).toBe('John');
      expect(response.body.data.lastName).toBe('Doe');
      expect(response.body.data.role).toBe('OWNER');
      expect(response.body.data.restaurant).toBeTruthy();
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Access token required');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid or expired token');
    });
  });
});