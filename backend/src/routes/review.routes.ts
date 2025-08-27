import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { Review } from '../models/Review.model';
import { Restaurant } from '../models/Restaurant.model';
import { User } from '../models/User.model';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

/**
 * @swagger
 * /api/reviews:
 *   get:
 *     summary: Get restaurant reviews
 *     tags: [Reviews]
 *     parameters:
 *       - in: query
 *         name: restaurant_id
 *         schema:
 *           type: string
 *         description: Filter by restaurant ID
 *     responses:
 *       200:
 *         description: List of reviews
 */
router.get('/', [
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

    const { restaurant_id } = req.query;
    const whereClause: any = {};

    if (restaurant_id) whereClause.restaurant_id = restaurant_id;

    const reviews = await Review.findAll({
      where: whereClause,
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name'],
        },
        {
          model: User,
          attributes: ['id', 'first_name', 'last_name'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({
      status: 'success',
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
