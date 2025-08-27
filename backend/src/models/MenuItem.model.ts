import {
  Table,
  Column,
  Model,
  DataType,
  BelongsTo,
  HasMany,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { Restaurant } from './Restaurant.model';
import { OrderItem } from './OrderItem.model';

export enum MenuCategory {
  APPETIZER = 'appetizer',
  MAIN_COURSE = 'main_course',
  DESSERT = 'dessert',
  BEVERAGE = 'beverage',
  SIDE_DISH = 'side_dish',
  SALAD = 'salad',
  SOUP = 'soup',
  BREAD = 'bread',
  SPECIAL = 'special',
}

export enum MenuItemStatus {
  AVAILABLE = 'available',
  UNAVAILABLE = 'unavailable',
  OUT_OF_STOCK = 'out_of_stock',
  SEASONAL = 'seasonal',
}

@Table({
  tableName: 'menu_items',
  timestamps: true,
})
export class MenuItem extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  name!: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description!: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  })
  price!: number;

  @Column({
    type: DataType.ENUM(...Object.values(MenuCategory)),
    allowNull: false,
  })
  category!: MenuCategory;

  @Column({
    type: DataType.ENUM(...Object.values(MenuItemStatus)),
    defaultValue: MenuItemStatus.AVAILABLE,
  })
  status!: MenuItemStatus;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  image!: string;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
  })
  images!: string[];

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  preparationTime!: number; // in minutes

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isVegetarian!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isVegan!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isGlutenFree!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isSpicy!: boolean;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 5,
    },
  })
  spiceLevel!: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  calories!: number;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  nutritionalInfo!: object;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
  })
  allergens!: string[];

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
  })
  ingredients!: string[];

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  orderCount!: number;

  @Column({
    type: DataType.DECIMAL(3, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 5,
    },
  })
  rating!: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  reviewCount!: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  sortOrder!: number;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isFeatured!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isPopular!: boolean;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  customizationOptions!: object;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  restaurantId!: string;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => Restaurant, 'restaurantId')
  restaurant!: Restaurant;

  @HasMany(() => OrderItem)
  orderItems!: OrderItem[];

  // Instance methods
  isAvailable(): boolean {
    return this.status === MenuItemStatus.AVAILABLE;
  }

  getFormattedPrice(): string {
    return `$${this.price.toFixed(2)}`;
  }

  getPreparationTimeFormatted(): string {
    if (this.preparationTime < 60) {
      return `${this.preparationTime} min`;
    }
    const hours = Math.floor(this.preparationTime / 60);
    const minutes = this.preparationTime % 60;
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  hasAllergen(allergen: string): boolean {
    return this.allergens?.includes(allergen) || false;
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    values.isAvailable = this.isAvailable();
    values.formattedPrice = this.getFormattedPrice();
    values.preparationTimeFormatted = this.getPreparationTimeFormatted();
    return values;
  }
}
