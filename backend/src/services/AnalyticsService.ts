import { Order } from '../models/Order.model';
import { Reservation } from '../models/Reservation.model';
import { Restaurant } from '../models/Restaurant.model';
import { User } from '../models/User.model';

export class AnalyticsService {
  constructor() {}

  async getDashboardStats(): Promise<any> {
    try {
      const [
        totalUsers,
        totalRestaurants,
        totalOrders,
        totalReservations,
      ] = await Promise.all([
        User.count(),
        Restaurant.count(),
        Order.count(),
        Reservation.count(),
      ]);

      return {
        totalUsers,
        totalRestaurants,
        totalOrders,
        totalReservations,
      };
    } catch (error) {
      console.error('Failed to get dashboard stats:', error);
      return {
        totalUsers: 0,
        totalRestaurants: 0,
        totalOrders: 0,
        totalReservations: 0,
      };
    }
  }

  async getOrderAnalytics(): Promise<any> {
    try {
      const orders = await Order.findAll({
        attributes: ['status', 'created_at'],
      });

      const statusCounts = orders.reduce((acc: any, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {});

      return {
        statusCounts,
        totalOrders: orders.length,
      };
    } catch (error) {
      console.error('Failed to get order analytics:', error);
      return {
        statusCounts: {},
        totalOrders: 0,
      };
    }
  }

  async getRestaurantAnalytics(): Promise<any> {
    try {
      const restaurants = await Restaurant.findAll({
        attributes: ['cuisine_type', 'city', 'average_rating'],
      });

      const cuisineStats = restaurants.reduce((acc: any, restaurant) => {
        if (!acc[restaurant.cuisine_type]) {
          acc[restaurant.cuisine_type] = { count: 0, totalRating: 0 };
        }
        acc[restaurant.cuisine_type].count++;
        acc[restaurant.cuisine_type].totalRating += restaurant.average_rating || 0;
        return acc;
      }, {});

      // Calculate average ratings
      Object.keys(cuisineStats).forEach(cuisine => {
        cuisineStats[cuisine].averageRating = 
          cuisineStats[cuisine].totalRating / cuisineStats[cuisine].count;
      });

      return {
        cuisineStats,
        totalRestaurants: restaurants.length,
      };
    } catch (error) {
      console.error('Failed to get restaurant analytics:', error);
      return {
        cuisineStats: {},
        totalRestaurants: 0,
      };
    }
  }
}
