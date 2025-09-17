import { Router, Response } from 'express';
import { prisma } from '../config/prisma';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types';
import { authenticateToken, AuthenticatedRequest, requireRole } from '../middleware/auth';
import { updateBrandProfileSchema, updateRestaurantSchema } from '../validation/schemas';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Get restaurant details
router.get('/', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: req.user!.restaurantId },
      include: {
        brandProfile: true,
        posIntegration: true,
        vendorConnections: true,
        users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    if (!restaurant) {
      const response: ApiResponse = {
        success: false,
        error: 'Restaurant not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse = {
      success: true,
      data: restaurant,
    };

    res.json(response);
  } catch (error) {
    logger.error('Get restaurant error:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
    };
    res.status(500).json(response);
  }
});

// Update restaurant details (owner/manager only)
router.put('/', requireRole(['OWNER', 'MANAGER']), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const validation = updateRestaurantSchema.validate(req.body);
    if (validation.error) {
      const response: ApiResponse = {
        success: false,
        error: `Validation error: ${validation.error.details[0].message}`,
      };
      res.status(400).json(response);
      return;
    }

    const updatedRestaurant = await prisma.restaurant.update({
      where: { id: req.user!.restaurantId },
      data: validation.value,
      include: {
        brandProfile: true,
      },
    });

    logger.info('Restaurant updated', {
      restaurantId: updatedRestaurant.id,
      updatedBy: req.user!.id,
    });

    const response: ApiResponse = {
      success: true,
      data: updatedRestaurant,
      message: 'Restaurant updated successfully',
    };

    res.json(response);
  } catch (error) {
    logger.error('Update restaurant error:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
    };
    res.status(500).json(response);
  }
});

// Get brand profile
router.get('/brand-profile', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const brandProfile = await prisma.brandProfile.findUnique({
      where: { restaurantId: req.user!.restaurantId },
    });

    if (!brandProfile) {
      const response: ApiResponse = {
        success: false,
        error: 'Brand profile not found',
      };
      res.status(404).json(response);
      return;
    }

    // Parse JSON fields for response
    const parsedBrandProfile = {
      ...brandProfile,
      cuisineTypes: JSON.parse(brandProfile.cuisineTypes),
      dietaryRestrictions: JSON.parse(brandProfile.dietaryRestrictions),
      sourcingPreferences: brandProfile.sourcingPreferences ? JSON.parse(brandProfile.sourcingPreferences) : null,
      qualityStandards: brandProfile.qualityStandards ? JSON.parse(brandProfile.qualityStandards) : null,
      allergenPolicies: brandProfile.allergenPolicies ? JSON.parse(brandProfile.allergenPolicies) : null,
    };

    const response: ApiResponse = {
      success: true,
      data: parsedBrandProfile,
    };

    res.json(response);
  } catch (error) {
    logger.error('Get brand profile error:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
    };
    res.status(500).json(response);
  }
});

// Update brand profile (owner/manager only)
router.put('/brand-profile', requireRole(['OWNER', 'MANAGER']), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const validation = updateBrandProfileSchema.validate(req.body);
    if (validation.error) {
      const response: ApiResponse = {
        success: false,
        error: `Validation error: ${validation.error.details[0].message}`,
      };
      res.status(400).json(response);
      return;
    }

    // Prepare data for database (convert arrays/objects to JSON strings)
    const updateData: any = {};
    
    if (validation.value.cuisineTypes) {
      updateData.cuisineTypes = JSON.stringify(validation.value.cuisineTypes);
    }
    if (validation.value.dietaryRestrictions) {
      updateData.dietaryRestrictions = JSON.stringify(validation.value.dietaryRestrictions);
    }
    if (validation.value.sourcingPreferences) {
      updateData.sourcingPreferences = JSON.stringify(validation.value.sourcingPreferences);
    }
    if (validation.value.qualityStandards) {
      updateData.qualityStandards = JSON.stringify(validation.value.qualityStandards);
    }
    if (validation.value.allergenPolicies) {
      updateData.allergenPolicies = JSON.stringify(validation.value.allergenPolicies);
    }
    
    // Copy scalar values
    ['priceRangeMin', 'priceRangeMax', 'priceRangeCurrency'].forEach(field => {
      if (validation.value[field] !== undefined) {
        updateData[field] = validation.value[field];
      }
    });

    const updatedBrandProfile = await prisma.brandProfile.upsert({
      where: { restaurantId: req.user!.restaurantId },
      update: updateData,
      create: {
        restaurantId: req.user!.restaurantId,
        cuisineTypes: JSON.stringify(validation.value.cuisineTypes || []),
        dietaryRestrictions: JSON.stringify(validation.value.dietaryRestrictions || []),
        sourcingPreferences: validation.value.sourcingPreferences ? JSON.stringify(validation.value.sourcingPreferences) : null,
        priceRangeMin: validation.value.priceRangeMin,
        priceRangeMax: validation.value.priceRangeMax,
        priceRangeCurrency: validation.value.priceRangeCurrency || 'USD',
        qualityStandards: validation.value.qualityStandards ? JSON.stringify(validation.value.qualityStandards) : null,
        allergenPolicies: validation.value.allergenPolicies ? JSON.stringify(validation.value.allergenPolicies) : null,
      },
    });

    // Parse JSON fields for response
    const parsedBrandProfile = {
      ...updatedBrandProfile,
      cuisineTypes: JSON.parse(updatedBrandProfile.cuisineTypes),
      dietaryRestrictions: JSON.parse(updatedBrandProfile.dietaryRestrictions),
      sourcingPreferences: updatedBrandProfile.sourcingPreferences ? JSON.parse(updatedBrandProfile.sourcingPreferences) : null,
      qualityStandards: updatedBrandProfile.qualityStandards ? JSON.parse(updatedBrandProfile.qualityStandards) : null,
      allergenPolicies: updatedBrandProfile.allergenPolicies ? JSON.parse(updatedBrandProfile.allergenPolicies) : null,
    };

    logger.info('Brand profile updated', {
      restaurantId: req.user!.restaurantId,
      updatedBy: req.user!.id,
    });

    const response: ApiResponse = {
      success: true,
      data: parsedBrandProfile,
      message: 'Brand profile updated successfully',
    };

    res.json(response);
  } catch (error) {
    logger.error('Update brand profile error:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
    };
    res.status(500).json(response);
  }
});

export default router;