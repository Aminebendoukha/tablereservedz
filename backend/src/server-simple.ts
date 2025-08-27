import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { QueryTypes } from 'sequelize';
import sequelize, { testConnection } from './config/database';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();
const PORT = process.env['PORT'] || 4000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env['CORS_ORIGIN'] || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'TableReserveDZ API',
    version: '1.0.0'
  });
});

// Database test endpoint
app.get('/api/v1/db-test', async (_req, res) => {
  try {
    await testConnection();
    res.json({
      status: 'success',
      message: 'Database connection successful',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Database connection failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Sample restaurants endpoint
app.get('/api/v1/restaurants', async (_req, res) => {
  try {
    const [results] = await sequelize.query('SELECT id, name, description, cuisine_type, average_rating, total_reviews FROM restaurants WHERE is_active = true ORDER BY average_rating DESC');
    
    res.json({
      status: 'success',
      data: results,
      count: Array.isArray(results) ? results.length : 0
    });
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch restaurants',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Sample menu items endpoint
app.get('/api/v1/restaurants/:restaurantId/menu', async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const results = await sequelize.query(`
      SELECT 
        mi.id, 
        mi.name, 
        mi.description, 
        mi.price, 
        mi.currency,
        mi.is_vegetarian,
        mi.is_available,
        mc.name as category_name
      FROM menu_items mi
      LEFT JOIN menu_categories mc ON mi.category_id = mc.id
      WHERE mi.restaurant_id = :restaurantId AND mi.is_available = true
      ORDER BY mc.display_order, mi.name
    `, {
      replacements: { restaurantId },
      type: QueryTypes.SELECT
    });
    
    res.json({
      status: 'success',
      data: results,
      count: Array.isArray(results) ? results.length : 0
    });
  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch menu items',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Error handling middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    error: process.env['NODE_ENV'] === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Start server
async function startServer() {
  try {
    // Test database connection
    await testConnection();
    console.log('✅ Database connection established successfully');
    
    // Start the server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🗄️ Database test: http://localhost:${PORT}/api/v1/db-test`);
      console.log(`🍽️ Restaurants: http://localhost:${PORT}/api/v1/restaurants`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await sequelize.close();
  process.exit(0);
});

// Start the server
startServer();
