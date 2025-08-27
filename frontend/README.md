# TableReserveDZ - React Native Frontend

A modern React Native application for restaurant reservations and food ordering in Algeria.

## 🚀 Features

### 🏠 Home Screen
- **Restaurant Discovery**: Browse popular restaurants with beautiful cards
- **Search Functionality**: Search restaurants by name, cuisine, or location
- **Quick Actions**: Easy access to reservations and orders
- **Pull-to-Refresh**: Refresh restaurant data
- **Responsive Design**: Optimized for different screen sizes

### 🍽️ Restaurant Details
- **Restaurant Information**: Photos, ratings, descriptions, and location
- **Menu Display**: Categorized menu items with prices and descriptions
- **Category Filtering**: Filter menu items by category
- **Reservation & Order**: Direct actions to make reservations or place orders
- **Beautiful UI**: Modern card-based design with gradients

### 🔐 Authentication
- **Login Screen**: Email/password authentication with validation
- **Register Screen**: User registration with comprehensive form validation
- **Social Login**: Google and Facebook login options (coming soon)
- **Form Validation**: Real-time validation with error messages
- **Password Visibility**: Toggle password visibility

### 📅 Reservations
- **Reservation Management**: View all your table reservations
- **Status Tracking**: Track reservation status (confirmed, pending, completed, cancelled)
- **Filter Options**: Filter by all, upcoming, or past reservations
- **Quick Actions**: Cancel or modify reservations
- **Pull-to-Refresh**: Refresh reservation data

### 🍕 Orders
- **Order History**: View all your food orders
- **Status Tracking**: Track order status (pending, confirmed, preparing, ready, delivered, cancelled)
- **Order Details**: View order items, totals, and delivery estimates
- **Reorder Functionality**: Easily reorder from previous restaurants
- **Filter Options**: Filter by all, active, or completed orders

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- React Native development environment
- Expo CLI
- Backend server running (see backend README)

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure API Connection
**IMPORTANT**: You need to update the API configuration to connect to your backend server.

1. Find your computer's IP address:
   - **Windows**: Run `ipconfig` in Command Prompt
   - **Mac/Linux**: Run `ifconfig` in Terminal
   - Look for your local IP (usually starts with `192.168.x.x` or `10.0.x.x`)

2. Update the API configuration in `src/config/api.ts`:
   ```typescript
   export const API_CONFIG = {
     BASE_URL: 'http://YOUR_IP_ADDRESS:4000', // Replace with your IP
     // ... other config
   };
   ```

### 3. Start the Development Server
```bash
npm start
# or
expo start
```

### 4. Run on Device/Simulator
- **iOS Simulator**: Press `i` in the terminal or scan QR code with Expo Go app
- **Android Emulator**: Press `a` in the terminal or scan QR code with Expo Go app
- **Physical Device**: Install Expo Go app and scan the QR code

## 📱 App Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.tsx      # Custom button component
│   │   ├── Header.tsx      # App header component
│   │   ├── Input.tsx       # Form input component
│   │   └── RestaurantCard.tsx # Restaurant display card
│   ├── config/
│   │   └── api.ts          # API configuration and endpoints
│   ├── navigation/
│   │   └── BottomTabs.tsx  # Bottom tab navigation
│   ├── screens/            # App screens
│   │   ├── Home.tsx        # Home screen with restaurants
│   │   ├── Restaurant.tsx  # Restaurant details screen
│   │   ├── Login.tsx       # Login screen
│   │   ├── Register.tsx    # Registration screen
│   │   ├── Reservations.tsx # Reservations management
│   │   └── Orders.tsx      # Orders management
│   └── theme/
│       └── index.ts        # App theme and styling
├── App.tsx                 # Main app component
└── package.json           # Dependencies and scripts
```

## 🎨 Design System

### Colors
- **Primary**: `#FF6B35` (Orange)
- **Secondary**: `#4ECDC4` (Teal)
- **Accent**: `#FFD93D` (Yellow)
- **Success**: `#4CAF50` (Green)
- **Error**: `#F44336` (Red)
- **Warning**: `#FF9800` (Orange)

### Typography
- **Large Title**: 40px
- **H1**: 30px
- **H2**: 22px
- **H3**: 20px
- **Body1**: 16px
- **Body2**: 14px
- **Body3**: 12px
- **Body4**: 10px

### Spacing
- **Base**: 8px
- **Padding**: 16px
- **Margin**: 16px
- **Radius**: 12px

## 🔧 Configuration

### API Configuration
The app uses a centralized API configuration in `src/config/api.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://192.168.1.100:4000', // Your backend URL
  TIMEOUT: 10000, // Request timeout
  RETRY_ATTEMPTS: 3, // Retry attempts for failed requests
};
```

### Environment Setup
For different environments, you can modify the API configuration:

- **Development**: Use your local IP address
- **Production**: Use your production domain
- **Android Emulator**: Use `10.0.2.2:4000`
- **iOS Simulator**: Use `localhost:4000`

## 🚨 Troubleshooting

### Common Issues

1. **"Unable to connect to server"**
   - Check if your backend server is running
   - Verify the IP address in `src/config/api.ts`
   - Ensure both devices are on the same network

2. **"Network request failed"**
   - Check your internet connection
   - Verify the backend server is accessible
   - Try using `localhost` for iOS simulator

3. **"Metro bundler error"**
   - Clear Metro cache: `npx expo start --clear`
   - Restart the development server
   - Check for syntax errors in your code

4. **"App crashes on startup"**
   - Check the console for error messages
   - Verify all dependencies are installed
   - Ensure the backend is running

### Debug Mode
Enable debug mode to see detailed logs:
```typescript
// In src/config/api.ts
export const API_CONFIG = {
  // ... other config
  DEBUG: true, // Enable debug logging
};
```

## 📦 Dependencies

### Core Dependencies
- `react-native`: Core React Native framework
- `expo`: Development platform and tools
- `@react-navigation/native`: Navigation library
- `@react-navigation/bottom-tabs`: Bottom tab navigation
- `@react-navigation/native-stack`: Stack navigation
- `react-native-reanimated`: Animation library
- `expo-linear-gradient`: Gradient components
- `axios`: HTTP client for API requests

### UI Dependencies
- `@expo/vector-icons`: Icon library
- `react-native-gesture-handler`: Gesture handling
- `react-native-safe-area-context`: Safe area handling

## 🔄 State Management

The app uses React's built-in state management:
- `useState` for local component state
- `useEffect` for side effects and API calls
- Props for component communication
- Navigation params for screen-to-screen data passing

## 🎯 Future Enhancements

- [ ] Push notifications for order updates
- [ ] Offline support with data caching
- [ ] Payment integration
- [ ] User reviews and ratings
- [ ] Favorite restaurants
- [ ] Order tracking with maps
- [ ] Multi-language support (Arabic, French, English)
- [ ] Dark mode support
- [ ] Advanced search filters
- [ ] Restaurant recommendations

## 📄 License

This project is part of the TableReserveDZ application.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section
2. Review the backend documentation
3. Check the console for error messages
4. Ensure your development environment is properly set up