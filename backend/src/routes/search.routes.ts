import express from 'express';
import { query, validationResult } from 'express-validator';
import { Restaurant } from '../models/Restaurant.model';
import { MenuItem } from '../models/MenuItem.model';
import { Op } from 'sequelize';

const router = express.Router();

/**
 * @swagger
 * /api/search/restaurants:
 *   get:
 *     summary: Search restaurants
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search query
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
 *     responses:
 *       200:
 *         description: Search results
 */
router.get('/restaurants', [
  query('q').optional().isString(),
  query('city').optional().isString(),
  query('cuisine_type').optional().isString(),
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

    const { q, city, cuisine_type } = req.query;
    const whereClause: any = { is_active: true };

    if (q) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
        { cuisine_type: { [Op.iLike]: `%${q}%` } },
      ];
    }

    if (city) whereClause.city = { [Op.iLike]: `%${city}%` };
    if (cuisine_type) whereClause.cuisine_type = { [Op.iLike]: `%${cuisine_type}%` };

    const restaurants = await Restaurant.findAll({
      where: whereClause,
      order: [['average_rating', 'DESC']],
    });

    res.json({
      status: 'success',
      data: restaurants,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/search/menu:
 *   get:
 *     summary: Search menu items
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search query
 *       - in: query
 *         name: restaurant_id
 *         schema:
 *           type: string
 *         description: Filter by restaurant ID
 *     responses:
 *       200:
 *         description: Search results
 */
router.get('/menu', [
  query('q').optional().isString(),
  query('restaurant_id').optional().isUUID(),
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

    const { q, restaurant_id } = req.query;
    const whereClause: any = { is_available: true };

    if (q) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
        { category_name: { [Op.iLike]: `%${q}%` } },
      ];
    }

    if (restaurant_id) whereClause.restaurant_id = restaurant_id;

    const menuItems = await MenuItem.findAll({
      where: whereClause,
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'city'],
        },
      ],
      order: [['name', 'ASC']],
    });

    res.json({
      status: 'success',
      data: menuItems,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
