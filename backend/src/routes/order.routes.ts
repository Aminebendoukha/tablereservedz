import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { Order } from '../models/Order.model';
import { OrderItem } from '../models/OrderItem.model';
import { Restaurant } from '../models/Restaurant.model';
import { User } from '../models/User.model';
import { MenuItem } from '../models/MenuItem.model';
import { authenticateToken } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         user_id:
 *           type: string
 *         restaurant_id:
 *           type: string
 *         order_number:
 *           type: string
 *         total_amount:
 *           type: number
 *         currency:
 *           type: string
 *         status:
 *           type: string
 *           enum: [pending, confirmed, preparing, ready, delivered, cancelled]
 *         delivery_address:
 *           type: string
 *         delivery_instructions:
 *           type: string
 *         estimated_delivery_time:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get user orders
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, preparing, ready, delivered, cancelled]
 *         description: Filter by order status
 *       - in: query
 *         name: restaurant_id
 *         schema:
 *           type: string
 *         description: Filter by restaurant ID
 *     responses:
 *       200:
 *         description: List of user orders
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
 *                     $ref: '#/components/schemas/Order'
 */
router.get('/', [
  authenticateToken,
  query('status').optional().isIn(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']),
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

    const { status, restaurant_id } = req.query;
    const userId = (req as any).user.id;

    const whereClause: any = { user_id: userId };
    if (status) whereClause.status = status;
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;

    const orders = await Order.findAll({
      where: whereClause,
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image', 'city'],
        },
        {
          model: OrderItem,
          include: [
            {
              model: MenuItem,
              attributes: ['id', 'name', 'price', 'image'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    const formattedOrders = orders.map(order => ({
      id: order.id,
      orderNumber: order.order_number,
      restaurantName: order.Restaurant?.name,
      restaurantImage: order.Restaurant?.image,
      totalAmount: order.total_amount,
      currency: order.currency,
      status: order.status,
      deliveryAddress: order.delivery_address,
      deliveryInstructions: order.delivery_instructions,
      estimatedDeliveryTime: order.estimated_delivery_time,
      createdAt: order.created_at,
      items: order.OrderItems?.map(item => ({
        id: item.id,
        name: item.MenuItem?.name,
        price: item.MenuItem?.price,
        quantity: item.quantity,
        image: item.MenuItem?.image,
      })),
    }));

    res.json({
      status: 'success',
      data: formattedOrders,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Get order by ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 */
router.get('/:id', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid order ID'),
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

    const order = await Order.findOne({
      where: { id, user_id: userId },
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image', 'city', 'cuisine_type'],
        },
        {
          model: OrderItem,
          include: [
            {
              model: MenuItem,
              attributes: ['id', 'name', 'price', 'image', 'description'],
            },
          ],
        },
        {
          model: User,
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found',
      });
    }

    const formattedOrder = {
      id: order.id,
      orderNumber: order.order_number,
      restaurantName: order.Restaurant?.name,
      restaurantImage: order.Restaurant?.image,
      restaurantCity: order.Restaurant?.city,
      restaurantCuisine: order.Restaurant?.cuisine_type,
      totalAmount: order.total_amount,
      currency: order.currency,
      status: order.status,
      deliveryAddress: order.delivery_address,
      deliveryInstructions: order.delivery_instructions,
      estimatedDeliveryTime: order.estimated_delivery_time,
      createdAt: order.created_at,
      items: order.OrderItems?.map(item => ({
        id: item.id,
        name: item.MenuItem?.name,
        price: item.MenuItem?.price,
        quantity: item.quantity,
        image: item.MenuItem?.image,
        description: item.MenuItem?.description,
      })),
      user: order.User,
    };

    res.json({
      status: 'success',
      data: formattedOrder,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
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
 *               - items
 *               - delivery_address
 *             properties:
 *               restaurant_id:
 *                 type: string
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     menu_item_id:
 *                       type: string
 *                     quantity:
 *                       type: number
 *               delivery_address:
 *                 type: string
 *               delivery_instructions:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order created successfully
 */
router.post('/', [
  authenticateToken,
  body('restaurant_id').isUUID().withMessage('Invalid restaurant ID'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.menu_item_id').isUUID().withMessage('Invalid menu item ID'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('delivery_address').isLength({ min: 10 }).withMessage('Delivery address must be at least 10 characters'),
  body('delivery_instructions').optional().isLength({ max: 500 }).withMessage('Delivery instructions must be less than 500 characters'),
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
    const { restaurant_id, items, delivery_address, delivery_instructions } = req.body;

    // Check if restaurant exists and is active
    const restaurant = await Restaurant.findByPk(restaurant_id);
    if (!restaurant) {
      return res.status(404).json({
        status: 'error',
        message: 'Restaurant not found',
      });
    }

    if (!restaurant.is_active) {
      return res.status(400).json({
        status: 'error',
        message: 'Restaurant is not currently accepting orders',
      });
    }

    // Validate menu items and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findOne({
        where: { id: item.menu_item_id, restaurant_id },
      });

      if (!menuItem) {
        return res.status(404).json({
          status: 'error',
          message: `Menu item ${item.menu_item_id} not found`,
        });
      }

      if (!menuItem.is_available) {
        return res.status(400).json({
          status: 'error',
          message: `Menu item ${menuItem.name} is not available`,
        });
      }

      totalAmount += menuItem.price * item.quantity;
      orderItems.push({
        menuItem,
        quantity: item.quantity,
        price: menuItem.price,
      });
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create order
    const order = await Order.create({
      user_id: userId,
      restaurant_id,
      order_number: orderNumber,
      total_amount: totalAmount,
      currency: 'DZD',
      status: 'pending',
      delivery_address,
      delivery_instructions,
      estimated_delivery_time: new Date(Date.now() + 45 * 60 * 1000), // 45 minutes from now
    });

    // Create order items
    for (const item of orderItems) {
      await OrderItem.create({
        order_id: order.id,
        menu_item_id: item.menuItem.id,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
      });
    }

    // Get order with details
    const orderWithDetails = await Order.findByPk(order.id, {
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image', 'city'],
        },
        {
          model: OrderItem,
          include: [
            {
              model: MenuItem,
              attributes: ['id', 'name', 'price', 'image'],
            },
          ],
        },
      ],
    });

    const formattedOrder = {
      id: orderWithDetails!.id,
      orderNumber: orderWithDetails!.order_number,
      restaurantName: orderWithDetails!.Restaurant?.name,
      restaurantImage: orderWithDetails!.Restaurant?.image,
      totalAmount: orderWithDetails!.total_amount,
      currency: orderWithDetails!.currency,
      status: orderWithDetails!.status,
      deliveryAddress: orderWithDetails!.delivery_address,
      deliveryInstructions: orderWithDetails!.delivery_instructions,
      estimatedDeliveryTime: orderWithDetails!.estimated_delivery_time,
      createdAt: orderWithDetails!.created_at,
      items: orderWithDetails!.OrderItems?.map(item => ({
        id: item.id,
        name: item.MenuItem?.name,
        price: item.MenuItem?.price,
        quantity: item.quantity,
        image: item.MenuItem?.image,
      })),
    };

    res.status(201).json({
      status: 'success',
      data: formattedOrder,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/orders/{id}/track:
 *   get:
 *     summary: Track order status
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order tracking information
 */
router.get('/:id/track', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid order ID'),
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

    const order = await Order.findOne({
      where: { id, user_id: userId },
      include: [
        {
          model: Restaurant,
          attributes: ['id', 'name', 'image'],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found',
      });
    }

    // Define tracking steps based on order status
    const trackingSteps = [
      { step: 'order_placed', title: 'Order Placed', completed: true, timestamp: order.created_at },
      { step: 'order_confirmed', title: 'Order Confirmed', completed: ['confirmed', 'preparing', 'ready', 'delivered'].includes(order.status), timestamp: order.status === 'pending' ? null : order.updated_at },
      { step: 'preparing', title: 'Preparing', completed: ['preparing', 'ready', 'delivered'].includes(order.status), timestamp: ['preparing', 'ready', 'delivered'].includes(order.status) ? order.updated_at : null },
      { step: 'ready', title: 'Ready for Delivery', completed: ['ready', 'delivered'].includes(order.status), timestamp: ['ready', 'delivered'].includes(order.status) ? order.updated_at : null },
      { step: 'delivered', title: 'Delivered', completed: order.status === 'delivered', timestamp: order.status === 'delivered' ? order.updated_at : null },
    ];

    const trackingInfo = {
      orderId: order.id,
      orderNumber: order.order_number,
      status: order.status,
      restaurantName: order.Restaurant?.name,
      estimatedDeliveryTime: order.estimated_delivery_time,
      currentStep: trackingSteps.find(step => step.completed === false)?.step || 'delivered',
      steps: trackingSteps,
    };

    res.json({
      status: 'success',
      data: trackingInfo,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/orders/{id}:
 *   delete:
 *     summary: Cancel order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 */
router.delete('/:id', [
  authenticateToken,
  param('id').isUUID().withMessage('Invalid order ID'),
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

    const order = await Order.findOne({
      where: { id, user_id: userId },
    });

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found',
      });
    }

    // Check if order can be cancelled
    if (order.status === 'cancelled' || order.status === 'delivered') {
      return res.status(400).json({
        status: 'error',
        message: 'Order cannot be cancelled',
      });
    }

    if (['preparing', 'ready'].includes(order.status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Order is already being prepared and cannot be cancelled',
      });
    }

    await order.update({ status: 'cancelled' });

    res.json({
      status: 'success',
      message: 'Order cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
