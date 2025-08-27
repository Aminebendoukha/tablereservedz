import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { Reservation } from '../models/Reservation.model';
import { Restaurant } from '../models/Restaurant.model';
import { User } from '../models/User.model';
import { authenticateToken } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Reservation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         user_id:
 *           type: string
 *         restaurant_id:
 *           type: string
 *         reservation_date:
 *           type: string
 *           format: date
 *         reservation_time:
 *           type: string
 *         party_size:
 *           type: number
 *         status:
 *           type: string
 *           enum: [pending, confirmed, cancelled, completed]
 *         special_requests:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/reservations:
 *   get:
 *     summary: Get user reservations
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, cancelled, completed]
 *         description: Filter by reservation status
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by reservation date
 *     responses:
 *       200:
 *         description: List of user reservations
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
 *                     $ref: '#/components/schemas/Reservation'
 */
router.get('/', [
  authenticateToken,
  query('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']),
  query('date').optional().isISO8601(),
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

    const { status, date } = req.query;
    const userId = (req as any).user.id;

    const whereClause: any = { user_id: userId };
    if (status) whereClause.status = status;
    if (date) whereClause.reservation_date = date;

    const reservations = await Reservation.findAll({
      where: whereClause,
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image', 'city'],
        },
        {
          model: User,
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
        },
      ],
      order: [['reservation_date', 'ASC'], ['reservation_time', 'ASC']],
    });

    const formattedReservations = reservations.map(reservation => ({
      id: reservation.id,
      restaurantName: reservation.Restaurant?.name,
      restaurantImage: reservation.Restaurant?.image,
      date: reservation.reservation_date,
      time: reservation.reservation_time,
      partySize: reservation.party_size,
      status: reservation.status,
      specialRequests: reservation.special_requests,
      createdAt: reservation.created_at,
    }));

    res.json({
      status: 'success',
      data: formattedReservations,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/reservations/{id}:
 *   get:
 *     summary: Get reservation by ID
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reservation ID
 *     responses:
 *       200:
 *         description: Reservation details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Reservation'
 */
router.get('/:id', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid reservation ID'),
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
    const userId = (req as any).user.id;

    const reservation = await Reservation.findOne({
      where: { id, user_id: userId },
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image', 'city', 'cuisine_type', 'price_range'],
        },
        {
          model: User,
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
        },
      ],
    });

    if (!reservation) {
      return res.status(404).json({
        status: 'error',
        message: 'Reservation not found',
      });
    }

    const formattedReservation = {
      id: reservation.id,
      restaurantName: reservation.Restaurant?.name,
      restaurantImage: reservation.Restaurant?.image,
      restaurantCity: reservation.Restaurant?.city,
      restaurantCuisine: reservation.Restaurant?.cuisine_type,
      restaurantPriceRange: reservation.Restaurant?.price_range,
      date: reservation.reservation_date,
      time: reservation.reservation_time,
      partySize: reservation.party_size,
      status: reservation.status,
      specialRequests: reservation.special_requests,
      createdAt: reservation.created_at,
      user: reservation.User,
    };

    res.json({
      status: 'success',
      data: formattedReservation,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/reservations:
 *   post:
 *     summary: Create a new reservation
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - restaurant_id
 *               - reservation_date
 *               - reservation_time
 *               - party_size
 *             properties:
 *               restaurant_id:
 *                 type: string
 *               reservation_date:
 *                 type: string
 *                 format: date
 *               reservation_time:
 *                 type: string
 *               party_size:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 20
 *               special_requests:
 *                 type: string
 *     responses:
 *       201:
 *         description: Reservation created successfully
 */
router.post('/', [
  authenticateToken,
  body('restaurant_id').isUUID().withMessage('Invalid restaurant ID'),
  body('reservation_date').isISO8601().withMessage('Invalid date format'),
  body('reservation_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid time format (HH:MM)'),
  body('party_size').isInt({ min: 1, max: 20 }).withMessage('Party size must be between 1 and 20'),
  body('special_requests').optional().isLength({ max: 500 }).withMessage('Special requests must be less than 500 characters'),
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

    const userId = (req as any).user.id;
    const { restaurant_id, reservation_date, reservation_time, party_size, special_requests } = req.body;

    // Check if restaurant exists
    const restaurant = await Restaurant.findByPk(restaurant_id);
    if (!restaurant) {
      return res.status(404).json({
        status: 'error',
        message: 'Restaurant not found',
      });
    }

    // Check if restaurant is active
    if (!restaurant.is_active) {
      return res.status(400).json({
        status: 'error',
        message: 'Restaurant is not currently accepting reservations',
      });
    }

    // Check if reservation date is in the future
    const reservationDateTime = new Date(`${reservation_date}T${reservation_time}`);
    if (reservationDateTime <= new Date()) {
      return res.status(400).json({
        status: 'error',
        message: 'Reservation date and time must be in the future',
      });
    }

    // Check for conflicting reservations
    const conflictingReservation = await Reservation.findOne({
      where: {
        user_id: userId,
        restaurant_id,
        reservation_date,
        reservation_time,
        status: ['pending', 'confirmed'],
      },
    });

    if (conflictingReservation) {
      return res.status(400).json({
        status: 'error',
        message: 'You already have a reservation at this time',
      });
    }

    const reservation = await Reservation.create({
      user_id: userId,
      restaurant_id,
      reservation_date,
      reservation_time,
      party_size,
      special_requests,
      status: 'pending',
    });

    // Include restaurant details in response
    const reservationWithDetails = await Reservation.findByPk(reservation.id, {
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image', 'city'],
        },
      ],
    });

    const formattedReservation = {
      id: reservationWithDetails!.id,
      restaurantName: reservationWithDetails!.Restaurant?.name,
      restaurantImage: reservationWithDetails!.Restaurant?.image,
      date: reservationWithDetails!.reservation_date,
      time: reservationWithDetails!.reservation_time,
      partySize: reservationWithDetails!.party_size,
      status: reservationWithDetails!.status,
      specialRequests: reservationWithDetails!.special_requests,
      createdAt: reservationWithDetails!.created_at,
    };

    res.status(201).json({
      status: 'success',
      data: formattedReservation,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/reservations/{id}:
 *   put:
 *     summary: Update reservation
 *     tags: [Reservations]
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
 *               reservation_date:
 *                 type: string
 *                 format: date
 *               reservation_time:
 *                 type: string
 *               party_size:
 *                 type: number
 *               special_requests:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reservation updated successfully
 */
router.put('/:id', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid reservation ID'),
  body('reservation_date').optional().isISO8601(),
  body('reservation_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('party_size').optional().isInt({ min: 1, max: 20 }),
  body('special_requests').optional().isLength({ max: 500 }),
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
    const userId = (req as any).user.id;

    const reservation = await Reservation.findOne({
      where: { id, user_id: userId },
    });

    if (!reservation) {
      return res.status(404).json({
        status: 'error',
        message: 'Reservation not found',
      });
    }

    // Check if reservation can be modified
    if (reservation.status === 'cancelled' || reservation.status === 'completed') {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot modify cancelled or completed reservations',
      });
    }

    await reservation.update(req.body);

    // Get updated reservation with details
    const updatedReservation = await Reservation.findByPk(id, {
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image', 'city'],
        },
      ],
    });

    const formattedReservation = {
      id: updatedReservation!.id,
      restaurantName: updatedReservation!.Restaurant?.name,
      restaurantImage: updatedReservation!.Restaurant?.image,
      date: updatedReservation!.reservation_date,
      time: updatedReservation!.reservation_time,
      partySize: updatedReservation!.party_size,
      status: updatedReservation!.status,
      specialRequests: updatedReservation!.special_requests,
      createdAt: updatedReservation!.created_at,
    };

    res.json({
      status: 'success',
      data: formattedReservation,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/reservations/{id}:
 *   delete:
 *     summary: Cancel reservation
 *     tags: [Reservations]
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
 *         description: Reservation cancelled successfully
 */
router.delete('/:id', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid reservation ID'),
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
    const userId = (req as any).user.id;

    const reservation = await Reservation.findOne({
      where: { id, user_id: userId },
    });

    if (!reservation) {
      return res.status(404).json({
        status: 'error',
        message: 'Reservation not found',
      });
    }

    // Check if reservation can be cancelled
    if (reservation.status === 'cancelled' || reservation.status === 'completed') {
      return res.status(400).json({
        status: 'error',
        message: 'Reservation is already cancelled or completed',
      });
    }

    await reservation.update({ status: 'cancelled' });

    res.json({
      status: 'success',
      message: 'Reservation cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
