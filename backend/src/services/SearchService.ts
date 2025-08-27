import { Restaurant } from '../models/Restaurant.model';
import { MenuItem } from '../models/MenuItem.model';
import { Op } from 'sequelize';

export class SearchService {
  constructor() {}

  async searchRestaurants(query: string, filters: any = {}): Promise<any[]> {
    try {
      const whereClause: any = { is_active: true };

      if (query) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${query}%` } },
          { description: { [Op.iLike]: `%${query}%` } },
          { cuisine_type: { [Op.iLike]: `%${query}%` } },
          { city: { [Op.iLike]: `%${query}%` } },
        ];
      }

      if (filters.city) whereClause.city = { [Op.iLike]: `%${filters.city}%` };
      if (filters.cuisine_type) whereClause.cuisine_type = { [Op.iLike]: `%${filters.cuisine_type}%` };
      if (filters.price_range) whereClause.price_range = filters.price_range;
      if (filters.min_rating) whereClause.average_rating = { [Op.gte]: filters.min_rating };

      const restaurants = await Restaurant.findAll({
        where: whereClause,
        order: [['average_rating', 'DESC']],
      });

      return restaurants;
    } catch (error) {
      console.error('Restaurant search failed:', error);
      return [];
    }
  }

  async searchMenuItems(query: string, filters: any = {}): Promise<any[]> {
    try {
      const whereClause: any = { is_available: true };

      if (query) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${query}%` } },
          { description: { [Op.iLike]: `%${query}%` } },
          { category_name: { [Op.iLike]: `%${query}%` } },
        ];
      }

      if (filters.restaurant_id) whereClause.restaurant_id = filters.restaurant_id;
      if (filters.category) whereClause.category_name = { [Op.iLike]: `%${filters.category}%` };
      if (filters.is_vegetarian !== undefined) whereClause.is_vegetarian = filters.is_vegetarian;
      if (filters.max_price) whereClause.price = { [Op.lte]: filters.max_price };

      const menuItems = await MenuItem.findAll({
        where: whereClause,
        include: [
          {
            model: Restaurant,
            attributes: ['id', 'name', 'city'],
          },
        ],
        order: [['name', 'ASC']],
      });

      return menuItems;
    } catch (error) {
      console.error('Menu item search failed:', error);
      return [];
    }
  }
}
