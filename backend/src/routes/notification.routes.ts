import express from 'express';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of notifications
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    // Placeholder for notifications
    res.json({
      status: 'success',
      data: [],
    });
  } catch (error) {
    next(error);
  }
});

export default router;
