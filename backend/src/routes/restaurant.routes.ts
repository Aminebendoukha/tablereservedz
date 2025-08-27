import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { Restaurant } from '../models/Restaurant.model';
import { MenuItem } from '../models/MenuItem.model';
import { Review } from '../models/Review.model';
import { OperatingHours } from '../models/OperatingHours.model';
import { authenticateToken } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Restaurant:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         cuisine_type:
 *           type: string
 *         city:
 *           type: string
 *         average_rating:
 *           type: number
 *         total_reviews:
 *           type: number
 *         price_range:
 *           type: string
 *         is_active:
 *           type: boolean
 *         image:
 *           type: string
 */

/**
 * @swagger
 * /api/restaurants:
 *   get:
 *     summary: Get all restaurants
 *     tags: [Restaurants]
 *     parameters:
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: Filter by city
 *       - in: query
 *         name: cuisine_type
 *         schema:
 *           type: string
 *         description: Filter by cuisine type
 *       - in: query
 *         name: rating
 *         schema:
 *           type: number
 *         description: Filter by minimum rating
 *       - in: query
 *         name: price_range
 *         schema:
 *           type: string
 *         description: Filter by price range
 *     responses:
 *       200:
 *         description: List of restaurants
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Restaurant'
 */
router.get('/', [
  query('city').optional().isString(),
  query('cuisine_type').optional().isString(),
  query('rating').optional().isFloat({ min: 0, max: 5 }),
  query('price_range').optional().isIn(['$', '$$', '$$$', '$$$$']),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { city, cuisine_type, rating, price_range } = req.query;
    const whereClause: any = { is_active: true };

    if (city) whereClause.city = city;
    if (cuisine_type) whereClause.cuisine_type = cuisine_type;
    if (price_range) whereClause.price_range = price_range;
    if (rating) whereClause.average_rating = { [Restaurant.sequelize.Op.gte]: rating };

    const restaurants = await Restaurant.findAll({
      where: whereClause,
      include: [
        {
          model: Review,
          attributes: ['rating'],
        },
        {
          model: OperatingHours,
          attributes: ['day_of_week', 'open_time', 'close_time', 'is_open'],
        },
      ],
      order: [['average_rating', 'DESC']],
    });

    // Calculate average ratings and total reviews
    const restaurantsWithStats = restaurants.map(restaurant => {
      const reviews = restaurant.Reviews || [];
      const averageRating = reviews.length > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
        : 0;
      
      return {
        id: restaurant.id,
        name: restaurant.name,
        description: restaurant.description,
        cuisine_type: restaurant.cuisine_type,
        city: restaurant.city,
        average_rating: parseFloat(averageRating.toFixed(1)),
        total_reviews: reviews.length,
        price_range: restaurant.price_range,
        is_active: restaurant.is_active,
        image: restaurant.image,
        operating_hours: restaurant.OperatingHours,
      };
    });

    res.json({
      status: 'success',
      data: restaurantsWithStats,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/restaurants/{id}:
 *   get:
 *     summary: Get restaurant by ID
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Restaurant ID
 *     responses:
 *       200:
 *         description: Restaurant details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Restaurant'
 */
router.get('/:id', [
  param('id').isUUID().withMessage('Invalid restaurant ID'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id, {
      include: [
        {
          model: Review,
          attributes: ['id', 'rating', 'comment', 'created_at'],
          include: [{
            model: Restaurant.sequelize.models.User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name'],
          }],
        },
        {
          model: OperatingHours,
          attributes: ['day_of_week', 'open_time', 'close_time', 'is_open'],
        },
      ],
    });

    if (!restaurant) {
      return res.status(404).json({
        status: 'error',
        message: 'Restaurant not found',
      });
    }

    // Calculate average rating and total reviews
    const reviews = restaurant.Reviews || [];
    const averageRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
      : 0;

    const restaurantData = {
      id: restaurant.id,
      name: restaurant.name,
      description: restaurant.description,
      cuisine_type: restaurant.cuisine_type,
      city: restaurant.city,
      average_rating: parseFloat(averageRating.toFixed(1)),
      total_reviews: reviews.length,
      price_range: restaurant.price_range,
      is_active: restaurant.is_active,
      image: restaurant.image,
      operating_hours: restaurant.OperatingHours,
      reviews: reviews,
    };

    res.json({
      status: 'success',
      data: restaurantData,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/restaurants/{id}/menu:
 *   get:
 *     summary: Get restaurant menu
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Restaurant ID
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by menu category
 *     responses:
 *       200:
 *         description: Restaurant menu items
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       price:
 *                         type: number
 *                       currency:
 *                         type: string
 *                       is_vegetarian:
 *                         type: boolean
 *                       is_available:
 *                         type: boolean
 *                       category_name:
 *                         type: string
 */
router.get('/:id/menu', [
  param('id').isUUID().withMessage('Invalid restaurant ID'),
  query('category').optional().isString(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;
    const { category } = req.query;

    // Check if restaurant exists
    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({
        status: 'error',
        message: 'Restaurant not found',
      });
    }

    const whereClause: any = { restaurant_id: id };
    if (category) whereClause.category_name = category;

    const menuItems = await MenuItem.findAll({
      where: whereClause,
      order: [['category_name', 'ASC'], ['name', 'ASC']],
    });

    res.json({
      status: 'success',
      data: menuItems,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/restaurants:
 *   post:
 *     summary: Create a new restaurant
 *     tags: [Restaurants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - cuisine_type
 *               - city
 *               - price_range
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               cuisine_type:
 *                 type: string
 *               city:
 *                 type: string
 *               price_range:
 *                 type: string
 *                 enum: ['$', '$$', '$$$', '$$$$']
 *               image:
 *                 type: string
 *     responses:
 *       201:
 *         description: Restaurant created successfully
 */
router.post('/', [
  authenticateToken,
  body('name').isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('description').isLength({ min: 10, max: 500 }).withMessage('Description must be between 10 and 500 characters'),
  body('cuisine_type').isLength({ min: 2, max: 50 }).withMessage('Cuisine type must be between 2 and 50 characters'),
  body('city').isLength({ min: 2, max: 50 }).withMessage('City must be between 2 and 50 characters'),
  body('price_range').isIn(['$', '$$', '$$$', '$$$$']).withMessage('Invalid price range'),
  body('image').optional().isURL().withMessage('Invalid image URL'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const restaurant = await Restaurant.create({
      ...req.body,
      is_active: true,
    });

    res.status(201).json({
      status: 'success',
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/restaurants/{id}:
 *   put:
 *     summary: Update restaurant
 *     tags: [Restaurants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               cuisine_type:
 *                 type: string
 *               city:
 *                 type: string
 *               price_range:
 *                 type: string
 *               image:
 *                 type: string
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Restaurant updated successfully
 */
router.put('/:id', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid restaurant ID'),
  body('name').optional().isLength({ min: 2, max: 100 }),
  body('description').optional().isLength({ min: 10, max: 500 }),
  body('cuisine_type').optional().isLength({ min: 2, max: 50 }),
  body('city').optional().isLength({ min: 2, max: 50 }),
  body('price_range').optional().isIn(['$', '$$', '$$$', '$$$$']),
  body('image').optional().isURL(),
  body('is_active').optional().isBoolean(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({
        status: 'error',
        message: 'Restaurant not found',
      });
    }

    await restaurant.update(req.body);

    res.json({
      status: 'success',
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/restaurants/{id}:
 *   delete:
 *     summary: Delete restaurant
 *     tags: [Restaurants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Restaurant deleted successfully
 */
router.delete('/:id', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid restaurant ID'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({
        status: 'error',
        message: 'Restaurant not found',
      });
    }

    await restaurant.destroy();

    res.json({
      status: 'success',
      message: 'Restaurant deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
