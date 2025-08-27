# TableReserveDZ Backend API

A comprehensive, modern backend API for the TableReserveDZ restaurant reservation and food ordering platform.

## 🚀 Features

### 🔐 Authentication & Security
- **JWT Authentication** with refresh tokens
- **Email verification** system
- **Password reset** functionality
- **Role-based access control** (Customer, Restaurant Owner, Admin)
- **Rate limiting** and request throttling
- **Helmet.js** security headers
- **CORS** configuration
- **Input validation** and sanitization

### 🏪 Restaurant Management
- **Restaurant profiles** with detailed information
- **Menu management** with categories and customization
- **Operating hours** management
- **Location-based** restaurant discovery
- **Rating and review** system
- **Restaurant status** management

### 📅 Reservation System
- **Table reservations** with real-time availability
- **Reservation management** (create, modify, cancel)
- **Special requests** and preferences
- **Reservation reminders** and notifications
- **Capacity management**

### 🍽️ Food Ordering
- **Menu browsing** with categories and filters
- **Order placement** with customization options
- **Real-time order tracking**
- **Delivery and pickup** options
- **Payment integration** (Stripe)
- **Order history** and reordering

### 📱 Real-time Features
- **Socket.IO** integration for real-time updates
- **Live order tracking**
- **Instant notifications**
- **Real-time chat** support

### 📧 Communication
- **Email notifications** with beautiful templates
- **SMS notifications** (Twilio integration)
- **Push notifications**
- **In-app messaging**

### 🔍 Search & Discovery
- **Advanced search** with filters
- **Location-based** restaurant discovery
- **Cuisine and price** filtering
- **Rating and review** filtering
- **Popular and trending** restaurants

### 📊 Analytics & Reporting
- **Order analytics** and statistics
- **Restaurant performance** metrics
- **User behavior** tracking
- **Revenue reporting**

## 🛠️ Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT with bcrypt
- **Real-time**: Socket.IO
- **Email**: Nodemailer
- **SMS**: Twilio
- **Payments**: Stripe
- **File Upload**: Multer + Cloudinary
- **Documentation**: Swagger/OpenAPI
- **Logging**: Winston
- **Validation**: Express-validator + Joi
- **Testing**: Jest + Supertest

## 📁 Project Structure

```
src/
├── config/           # Configuration files
│   └── database.ts   # Database configuration
├── models/           # Sequelize models
│   ├── User.model.ts
│   ├── Restaurant.model.ts
│   ├── MenuItem.model.ts
│   ├── Reservation.model.ts
│   ├── Order.model.ts
│   ├── OrderItem.model.ts
│   ├── Review.model.ts
│   └── OperatingHours.model.ts
├── routes/           # API routes
│   ├── auth.routes.ts
│   ├── user.routes.ts
│   ├── restaurant.routes.ts
│   ├── menu.routes.ts
│   ├── reservation.routes.ts
│   ├── order.routes.ts
│   ├── review.routes.ts
│   ├── search.routes.ts
│   ├── notification.routes.ts
│   ├── payment.routes.ts
│   ├── upload.routes.ts
│   └── admin.routes.ts
├── middleware/       # Custom middleware
│   ├── errorHandler.ts
│   ├── notFoundHandler.ts
│   ├── requestLogger.ts
│   └── validateRequest.ts
├── services/         # Business logic services
│   ├── EmailService.ts
│   ├── SMSService.ts
│   ├── PaymentService.ts
│   ├── NotificationService.ts
│   ├── SearchService.ts
│   └── AnalyticsService.ts
├── utils/            # Utility functions
│   ├── orderUtils.ts
│   ├── geoUtils.ts
│   └── validationUtils.ts
├── templates/        # Email templates
│   └── emails/
└── server.ts         # Main server file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- Redis (optional, for caching)
- SMTP server (Gmail, SendGrid, etc.)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   # Server Configuration
   NODE_ENV=development
   PORT=4000
   
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=tablereservedz
   DB_USER=postgres
   DB_PASSWORD=your_password
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   
   # Email Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   
   # Other configurations...
   ```

4. **Database Setup**
   ```bash
   # Create database
   createdb tablereservedz
   
   # Run migrations (in development)
   npm run dev
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm run build
   npm start
   ```

## 📚 API Documentation

Once the server is running, you can access the API documentation at:

- **Swagger UI**: `http://localhost:4000/api-docs`
- **Health Check**: `http://localhost:4000/health`

## 🔧 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run seed` - Seed database with sample data
- `npm run migrate` - Run database migrations

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Available Endpoints

#### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/verify-email` - Verify email address
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `POST /api/v1/auth/logout` - User logout

#### Users
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile
- `DELETE /api/v1/users/profile` - Delete user account

#### Restaurants
- `GET /api/v1/restaurants` - Get all restaurants
- `GET /api/v1/restaurants/:id` - Get restaurant details
- `POST /api/v1/restaurants` - Create restaurant (Admin/Restaurant Owner)
- `PUT /api/v1/restaurants/:id` - Update restaurant
- `DELETE /api/v1/restaurants/:id` - Delete restaurant

#### Reservations
- `GET /api/v1/reservations` - Get user reservations
- `POST /api/v1/reservations` - Create reservation
- `PUT /api/v1/reservations/:id` - Update reservation
- `DELETE /api/v1/reservations/:id` - Cancel reservation

#### Orders
- `GET /api/v1/orders` - Get user orders
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders/:id` - Get order details
- `PUT /api/v1/orders/:id/status` - Update order status

#### Reviews
- `GET /api/v1/reviews` - Get reviews
- `POST /api/v1/reviews` - Create review
- `PUT /api/v1/reviews/:id` - Update review
- `DELETE /api/v1/reviews/:id` - Delete review

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📊 Database Schema

The application uses PostgreSQL with the following main tables:

- **users** - User accounts and profiles
- **restaurants** - Restaurant information
- **menu_items** - Restaurant menu items
- **reservations** - Table reservations
- **orders** - Food orders
- **order_items** - Individual items in orders
- **reviews** - User reviews and ratings
- **operating_hours** - Restaurant operating hours

## 🔒 Security Features

- **Password hashing** with bcrypt
- **JWT token** authentication
- **Rate limiting** to prevent abuse
- **Input validation** and sanitization
- **CORS** protection
- **Security headers** with Helmet.js
- **SQL injection** protection with Sequelize
- **XSS protection**

## 📈 Performance Features

- **Database connection pooling**
- **Response compression**
- **Request logging**
- **Error tracking**
- **Caching** (Redis integration)
- **Image optimization**

## 🚀 Deployment

### Docker Deployment

```bash
# Build Docker image
docker build -t tablereservedz-backend .

# Run container
docker run -p 4000:4000 tablereservedz-backend
```

### Environment Variables

Make sure to set all required environment variables in production:

- Database credentials
- JWT secrets
- Email/SMS credentials
- Payment API keys
- File upload credentials

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Email: support@tablereservedz.com
- Documentation: `/api-docs`
- Issues: GitHub Issues

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
- **v1.1.0** - Added real-time features and Socket.IO
- **v1.2.0** - Enhanced security and performance
- **v1.3.0** - Added analytics and reporting features

---

**TableReserveDZ Backend** - Powering the future of restaurant reservations and food ordering! 🍽️✨
