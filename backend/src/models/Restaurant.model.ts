import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { User } from './User.model';
import { MenuItem } from './MenuItem.model';
import { Reservation } from './Reservation.model';
import { Review } from './Review.model';
import { OperatingHours } from './OperatingHours.model';

export enum RestaurantStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_APPROVAL = 'pending_approval',
}

export enum PriceRange {
  BUDGET = '$',
  MODERATE = '$$',
  EXPENSIVE = '$$$',
  LUXURY = '$$$$',
}

export enum CuisineType {
  ALGERIAN = 'algerian',
  MOROCCAN = 'moroccan',
  TUNISIAN = 'tunisian',
  MEDITERRANEAN = 'mediterranean',
  ITALIAN = 'italian',
  FRENCH = 'french',
  CHINESE = 'chinese',
  JAPANESE = 'japanese',
  INDIAN = 'indian',
  MEXICAN = 'mexican',
  AMERICAN = 'american',
  INTERNATIONAL = 'international',
  FAST_FOOD = 'fast_food',
  CAFE = 'cafe',
  BAKERY = 'bakery',
  SEAFOOD = 'seafood',
  STEAKHOUSE = 'steakhouse',
  VEGETARIAN = 'vegetarian',
  VEGAN = 'vegan',
  OTHER = 'other',
}

@Table({
  tableName: 'restaurants',
  timestamps: true,
})
export class Restaurant extends Model {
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
    type: DataType.ENUM(...Object.values(CuisineType)),
    allowNull: false,
  })
  cuisine!: CuisineType;

  @Column({
    type: DataType.ENUM(...Object.values(PriceRange)),
    allowNull: false,
  })
  priceRange!: PriceRange;

  @Column({
    type: DataType.ENUM(...Object.values(RestaurantStatus)),
    defaultValue: RestaurantStatus.PENDING_APPROVAL,
  })
  status!: RestaurantStatus;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  address!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  city!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  country!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  phone!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  website!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  email!: string;

  @Column({
    type: DataType.DECIMAL(10, 8),
    allowNull: false,
  })
  latitude!: number;

  @Column({
    type: DataType.DECIMAL(11, 8),
    allowNull: false,
  })
  longitude!: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  logo!: string;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
  })
  images!: string[];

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
    allowNull: true,
  })
  capacity!: number;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isOpen!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  acceptsReservations!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  acceptsOrders!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  hasDelivery!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  hasTakeaway!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  hasParking!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  hasWifi!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isWheelchairAccessible!: boolean;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  amenities!: object;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  paymentMethods!: object;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  ownerId!: string;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => User, 'ownerId')
  owner!: User;

  @HasMany(() => MenuItem)
  menuItems!: MenuItem[];

  @HasMany(() => Reservation)
  reservations!: Reservation[];

  @HasMany(() => Review)
  reviews!: Review[];

  @HasMany(() => OperatingHours)
  operatingHours!: OperatingHours[];

  // Instance methods
  isCurrentlyOpen(): boolean {
    if (!this.isOpen) return false;
    
    const now = new Date();
    const dayOfWeek = now.getDay();
    const currentTime = now.getHours() * 100 + now.getMinutes();
    
    // This is a simplified check - in real implementation, you'd check operating hours
    return true;
  }

  getAverageRating(): number {
    return this.rating || 0;
  }

  getFormattedAddress(): string {
    return `${this.address}, ${this.city}, ${this.country}`;
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    values.isCurrentlyOpen = this.isCurrentlyOpen();
    return values;
  }
}
