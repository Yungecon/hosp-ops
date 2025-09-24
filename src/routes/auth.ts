
import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types';
import { validateRequest } from '../middleware/validation';
import { createUserSchema, createRestaurantSchema, createBrandProfileSchema } from '../validation/schemas';
import { UserRole } from '../types/database';

const router = Router();

// Login endpoint
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const response: ApiResponse = {
        success: false,
        error: 'Email and password are required',
      };
      res.status(400).json(response);
      return;
    }

    // Find user with restaurant data
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        restaurant: {
          include: {
            brandProfile: true,
          },
        },
      },
    });

    if (!user) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid credentials',
      };
      res.status(401).json(response);
      return;
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid credentials',
      };
      res.status(401).json(response);
      return;
    }

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      logger.error('JWT_SECRET not configured');
      const response: ApiResponse = {
        success: false,
        error: 'Server configuration error',
      };
      res.status(500).json(response);
      return;
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        restaurantId: user.restaurantId,
        role: user.role,
      },
      jwtSecret,
      { expiresIn: '24h' }
    );

    // Generate refresh token (valid for 7 days)
    const refreshToken = jwt.sign(
      { id: user.id },
      jwtSecret,
      { expiresIn: '7d' }
    );

    logger.info('User logged in successfully', { userId: user.id, email: user.email });

    const response: ApiResponse = {
      success: true,
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          restaurant: user.restaurant,
        },
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Login error:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
    };
    res.status(500).json(response);
  }
});

// Register restaurant and owner
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { restaurant, user, brandProfile } = req.body;

    // Validate input data
    const restaurantValidation = createRestaurantSchema.validate(restaurant);
    if (restaurantValidation.error) {
      const response: ApiResponse = {
        success: false,
        error: `Restaurant validation error: ${restaurantValidation.error.details[0].message}`,
      };
      res.status(400).json(response);
      return;
    }

    const userValidation = createUserSchema.validate(user);
    if (userValidation.error) {
      const response: ApiResponse = {
        success: false,
        error: `User validation error: ${userValidation.error.details[0].message}`,
      };
      res.status(400).json(response);
      return;
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: user.email.toLowerCase() },
    });

    if (existingUser) {
      const response: ApiResponse = {
        success: false,
        error: 'User with this email already exists',
      };
      res.status(409).json(response);
      return;
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(user.password, saltRounds);

    // Create restaurant, user, and brand profile in a transaction
    const result = await prisma.$transaction(async (tx: any) => {
      // Create restaurant
      const newRestaurant = await tx.restaurant.create({
        data: {
          name: restaurant.name,
          address: restaurant.address,
          city: restaurant.city,
          state: restaurant.state,
          zipCode: restaurant.zipCode,
          latitude: restaurant.latitude,
          longitude: restaurant.longitude,
        },
      });

      // Create owner user
      const newUser = await tx.user.create({
        data: {
          email: user.email.toLowerCase(),
          passwordHash,
          restaurantId: newRestaurant.id,
          role: UserRole.OWNER,
          firstName: user.firstName,
          lastName: user.lastName,
        },
      });

      // Create brand profile if provided
      let newBrandProfile = null;
      if (brandProfile) {
        const brandProfileValidation = createBrandProfileSchema.validate({
          ...brandProfile,
          restaurantId: newRestaurant.id,
        });

        if (brandProfileValidation.error) {
          throw new Error(`Brand profile validation error: ${brandProfileValidation.error.details[0].message}`);
        }

        newBrandProfile = await tx.brandProfile.create({
          data: {
            restaurantId: newRestaurant.id,
            cuisineTypes: JSON.stringify(brandProfile.cuisineTypes || []),
            dietaryRestrictions: JSON.stringify(brandProfile.dietaryRestrictions || []),
            sourcingPreferences: brandProfile.sourcingPreferences ? JSON.stringify(brandProfile.sourcingPreferences) : null,
            priceRangeMin: brandProfile.priceRangeMin,
            priceRangeMax: brandProfile.priceRangeMax,
            priceRangeCurrency: brandProfile.priceRangeCurrency || 'USD',
            qualityStandards: brandProfile.qualityStandards ? JSON.stringify(brandProfile.qualityStandards) : null,
            allergenPolicies: brandProfile.allergenPolicies ? JSON.stringify(brandProfile.allergenPolicies) : null,
          },
        });
      }

      return { restaurant: newRestaurant, user: newUser, brandProfile: newBrandProfile };
    });

    logger.info('Restaurant and user registered successfully', {
      restaurantId: result.restaurant.id,
      userId: result.user.id,
      email: result.user.email,
    });

    const response: ApiResponse = {
      success: true,
      data: {
        restaurant: result.restaurant,
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          role: result.user.role,
        },
        brandProfile: result.brandProfile,
      },
      message: 'Restaurant registered successfully',
    };

    res.status(201).json(response);
  } catch (error) {
    logger.error('Registration error:', error);
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
    };
    res.status(500).json(response);
  }
});

// Refresh token endpoint
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      const response: ApiResponse = {
        success: false,
        error: 'Refresh token required',
      };
      res.status(400).json(response);
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      logger.error('JWT_SECRET not configured');
      const response: ApiResponse = {
        success: false,
        error: 'Server configuration error',
      };
      res.status(500).json(response);
      return;
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, jwtSecret) as { id: string };

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        restaurant: true,
      },
    });

    if (!user) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid refresh token',
      };
      res.status(401).json(response);
      return;
    }

    // Generate new access token
    const newToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        restaurantId: user.restaurantId,
        role: user.role,
      },
      jwtSecret,
      { expiresIn: '24h' }
    );

    const response: ApiResponse = {
      success: true,
      data: {
        token: newToken,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Token refresh error:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Invalid or expired refresh token',
    };
    res.status(401).json(response);
  }
});

// Get current user profile
router.get('/me', async (req: Request, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      const response: ApiResponse = {
        success: false,
        error: 'Access token required',
      };
      res.status(401).json(response);
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      const response: ApiResponse = {
        success: false,
        error: 'Server configuration error',
      };
      res.status(500).json(response);
      return;
    }

    const decoded = jwt.verify(token, jwtSecret) as {
      id: string;
      email: string;
      restaurantId: string;
      role: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        restaurant: {
          include: {
            brandProfile: true,
          },
        },
      },
    });

    if (!user) {
      const response: ApiResponse = {
        success: false,
        error: 'User not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse = {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        restaurant: user.restaurant,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get user profile error:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Invalid or expired token',
    };
    res.status(401).json(response);
  }
});

export default router;