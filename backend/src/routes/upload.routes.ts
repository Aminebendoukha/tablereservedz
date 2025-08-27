import express from 'express';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Upload file
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: File uploaded
 */
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    // Placeholder for file upload
    res.json({
      status: 'success',
      message: 'File uploaded successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
