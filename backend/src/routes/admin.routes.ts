import express from 'express';
import { authenticateAdmin } from '../middleware/auth';

const router = express.Router();

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard data
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data
 */
router.get('/dashboard', authenticateAdmin, async (req, res, next) => {
  try {
    // Placeholder for admin dashboard
    res.json({
      status: 'success',
      data: {
        totalUsers: 0,
        totalRestaurants: 0,
        totalOrders: 0,
        totalReservations: 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
