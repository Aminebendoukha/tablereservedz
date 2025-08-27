# TableReserveDZ - Complete Restaurant Reservation & Food Ordering Platform

A modern, full-stack restaurant reservation and food ordering application built for Algeria, featuring React Native frontend, Node.js backend, and PostgreSQL database.

## 🚀 Project Overview

TableReserveDZ is a comprehensive platform that connects customers with restaurants across Algeria, offering seamless table reservations, food ordering, and real-time order tracking. Built with modern technologies and best practices.

## ✨ Key Features

### 🍽️ Restaurant Management
- **Restaurant Discovery**: Browse restaurants by location, cuisine, and ratings
- **Advanced Search**: Filter by price range, ratings, amenities, and availability
- **Menu Management**: Complete menu system with categories, pricing, and customization
- **Operating Hours**: Real-time availability and operating hours
- **Reviews & Ratings**: Customer feedback and rating system

### 📅 Reservation System
- **Table Reservations**: Easy table booking with date/time selection
- **Party Size Management**: Support for different group sizes
- **Special Requests**: Custom requirements and dietary preferences
- **Reservation Management**: View, modify, and cancel reservations
- **Real-time Updates**: Live status updates and notifications

### 🛒 Food Ordering
- **Online Menu**: Browse complete restaurant menus with photos
- **Customization**: Item customization and special instructions
- **Order Tracking**: Real-time order status and delivery tracking
- **Payment Integration**: Multiple payment methods support
- **Order History**: Complete order history and reordering

### 👤 User Experience
- **User Profiles**: Personal information and preferences
- **Favorites**: Save favorite restaurants and menu items
- **Notifications**: Push notifications for orders and reservations
- **Multi-language**: Support for Arabic, French, and English
- **Dark Mode**: Theme customization

### 🔧 Admin Features
- **Restaurant Dashboard**: Analytics and order management
- **Menu Management**: Add, edit, and manage menu items
- **Order Processing**: Real-time order management
- **Customer Support**: Built-in support system

## 🛠️ Technology Stack

### Frontend (React Native)
- **Framework**: React Native with Expo
- **Navigation**: React Navigation v6
- **State Management**: React Hooks & Context API
- **UI Components**: Custom components with React Native Reanimated
- **Styling**: Custom design system with TypeScript
- **HTTP Client**: Axios with interceptors
- **Storage**: AsyncStorage for local data
- **Animations**: React Native Reanimated 3
- **Haptics**: Expo Haptics for feedback

### Backend (Node.js)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with middleware
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT with refresh tokens
- **Validation**: Express-validator
- **Documentation**: Swagger/OpenAPI
- **Logging**: Winston logger
- **Security**: Helmet, CORS, rate limiting
- **Real-time**: Socket.IO (planned)

### Database
- **Primary**: PostgreSQL
- **Cache**: Redis (planned)
- **Migrations**: Sequelize migrations
- **Seeding**: Database seeding scripts

### DevOps
- **Containerization**: Docker & Docker Compose
- **Environment**: Development, staging, production
- **API Versioning**: RESTful API with versioning
- **Error Handling**: Comprehensive error management

## 📱 App Screenshots

### Home Screen
- Restaurant discovery with beautiful cards
- Search and filtering capabilities
- Quick actions for reservations and orders

### Restaurant Details
- Complete restaurant information
- Menu browsing with categories
- Reservation and ordering options

### Search & Filter
- Advanced search functionality
- Multiple filter options
- Search suggestions

### User Profile
- Personal information management
- Order and reservation history
- Preferences and settings

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL 14+
- React Native development environment
- Expo CLI

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/TableReserveDZ.git
cd TableReserveDZ
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Edit .env with your database credentials

# Set up database
npm run db:migrate
npm run db:seed

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Configure API connection
# Edit src/config/api.ts with your backend URL

# Start Expo development server
npm start
```

### 4. Database Setup
```bash
cd database

# Run initialization script
psql -U your_username -d your_database -f init.sql

# Run seeding script
psql -U your_username -d your_database -f seed.sql
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/tablereservedz
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tablereservedz
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Redis Configuration (optional)
REDIS_URL=redis://localhost:6379

# Email Configuration (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# File Upload (optional)
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

#### Frontend (src/config/api.ts)
```typescript
export const API_CONFIG = {
  // Development - Change to your computer's IP address
  BASE_URL: 'http://192.168.1.100:4000',
  
  // Production
  // BASE_URL: 'https://your-production-domain.com',
  
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};
```

## 📁 Project Structure

```
TableReserveDZ/
├── frontend/                 # React Native application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── screens/         # App screens
│   │   ├── navigation/      # Navigation configuration
│   │   ├── services/        # API services
│   │   ├── config/          # Configuration files
│   │   ├── theme/           # Design system
│   │   └── utils/           # Utility functions
│   ├── App.tsx              # Main app component
│   └── package.json
├── backend/                  # Node.js API server
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── models/          # Database models
│   │   ├── middleware/      # Express middleware
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utility functions
│   │   └── config/          # Configuration
│   ├── server.ts            # Main server file
│   └── package.json
├── database/                 # Database scripts
│   ├── init.sql             # Database initialization
│   ├── seed.sql             # Sample data
│   └── migrations/          # Database migrations
├── docker-compose.yml        # Docker configuration
└── README.md
```

## 🎨 Design System

### Colors
- **Primary**: `#FF6B35` (Modern Orange)
- **Secondary**: `#4ECDC4` (Modern Teal)
- **Accent**: `#FFD93D` (Modern Yellow)
- **Success**: `#10B981` (Green)
- **Error**: `#EF4444` (Red)
- **Warning**: `#F59E0B` (Orange)

### Typography
- **Large Title**: 48px
- **H1**: 32px
- **H2**: 24px
- **H3**: 20px
- **Body1**: 16px
- **Body2**: 14px
- **Caption**: 11px

### Spacing
- **Base**: 8px
- **Padding**: 16px
- **Margin**: 16px
- **Radius**: 12px

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh` - Refresh token

### Restaurants
- `GET /api/v1/restaurants` - Get all restaurants
- `GET /api/v1/restaurants/:id` - Get restaurant details
- `GET /api/v1/restaurants/:id/menu` - Get restaurant menu

### Reservations
- `GET /api/v1/reservations` - Get user reservations
- `POST /api/v1/reservations` - Create reservation
- `PUT /api/v1/reservations/:id` - Update reservation
- `DELETE /api/v1/reservations/:id` - Cancel reservation

### Orders
- `GET /api/v1/orders` - Get user orders
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders/:id` - Get order details
- `GET /api/v1/orders/:id/track` - Track order

### Search
- `GET /api/v1/search/restaurants` - Search restaurants
- `GET /api/v1/search/menu` - Search menu items

## 🧪 Testing

### Backend Testing
```bash
cd backend

# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run all tests with coverage
npm run test:coverage
```

### Frontend Testing
```bash
cd frontend

# Run unit tests
npm test

# Run component tests
npm run test:components

# Run E2E tests
npm run test:e2e
```

## 🚀 Deployment

### Backend Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Frontend Deployment
```bash
# Build for production
expo build:android
expo build:ios

# Or build for web
expo build:web
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build individual services
docker build -t tablereservedz-backend ./backend
docker build -t tablereservedz-frontend ./frontend
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Use conventional commit messages
- Follow the established code style
- Add documentation for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Common Issues

#### Backend Issues
- **Database Connection**: Ensure PostgreSQL is running and credentials are correct
- **Port Conflicts**: Change PORT in .env if 4000 is occupied
- **JWT Errors**: Verify JWT_SECRET is set in environment variables

#### Frontend Issues
- **API Connection**: Update BASE_URL in src/config/api.ts
- **Metro Bundler**: Clear cache with `expo start --clear`
- **Dependencies**: Run `npm install` and clear node_modules if needed

#### Database Issues
- **Migration Errors**: Run `npm run db:migrate:undo` and retry
- **Connection Timeout**: Check PostgreSQL service status
- **Permission Errors**: Verify database user permissions

### Getting Help
- Check the [Issues](https://github.com/yourusername/TableReserveDZ/issues) page
- Create a new issue with detailed information
- Join our [Discord](https://discord.gg/tablereservedz) community

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Basic restaurant discovery
- ✅ User authentication
- ✅ Reservation system
- ✅ Order management
- ✅ Search and filtering

### Phase 2 (Next)
- 🔄 Real-time notifications
- 🔄 Payment integration
- 🔄 Push notifications
- 🔄 Offline support
- 🔄 Multi-language support

### Phase 3 (Future)
- 📋 Restaurant analytics dashboard
- 📋 Advanced search algorithms
- 📋 Social features
- 📋 Loyalty program
- 📋 AI-powered recommendations

## 🙏 Acknowledgments

- React Native community for the amazing framework
- Expo team for the development tools
- PostgreSQL community for the robust database
- All contributors and supporters

---

**Made with ❤️ for Algeria**

For questions, support, or contributions, please reach out to our team!
