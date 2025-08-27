import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { MenuItem } from '../models/MenuItem.model';
import { Restaurant } from '../models/Restaurant.model';
import { authenticateToken, authenticateRestaurantOwner } from '../middleware/auth';

const router = express.Router();

/**
 * @swagger
 * /api/menu:
 *   get:
 *     summary: Get menu items
 *     tags: [Menu]
 *     parameters:
 *       - in: query
 *         name: restaurant_id
 *         schema:
 *           type: string
 *         description: Filter by restaurant ID
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *     responses:
 *       200:
 *         description: List of menu items
 */
router.get('/', [
  query('restaurant_id').optional().isUUID(),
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

    const { restaurant_id, category } = req.query;
    const whereClause: any = { is_available: true };

    if (restaurant_id) whereClause.restaurant_id = restaurant_id;
    if (category) whereClause.category_name = category;

    const menuItems = await MenuItem.findAll({
      where: whereClause,
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'city'],
        },
      ],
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

export default router;
