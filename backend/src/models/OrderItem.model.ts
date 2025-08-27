import {
  Table,
  Column,
  Model,
  DataType,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { Order } from './Order.model';
import { MenuItem } from './MenuItem.model';

@Table({
  tableName: 'order_items',
  timestamps: true,
})
export class OrderItem extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  orderId!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  menuItemId!: string;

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
  })
  unitPrice!: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1,
    },
  })
  quantity!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  totalPrice!: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  image!: string;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  customization!: object;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
  })
  specialInstructions!: string[];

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
    type: DataType.DECIMAL(3, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 5,
    },
  })
  rating!: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  review!: string;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  metadata!: object;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => Order, 'orderId')
  order!: Order;

  @BelongsTo(() => MenuItem, 'menuItemId')
  menuItem!: MenuItem;

  // Instance methods
  getFormattedUnitPrice(): string {
    return `$${this.unitPrice.toFixed(2)}`;
  }

  getFormattedTotalPrice(): string {
    return `$${this.totalPrice.toFixed(2)}`;
  }

  getFormattedQuantity(): string {
    return `${this.quantity}x`;
  }

  hasAllergen(allergen: string): boolean {
    return this.allergens?.includes(allergen) || false;
  }

  getCustomizationText(): string {
    if (!this.customization) return '';
    
    const customizations = [];
    for (const [key, value] of Object.entries(this.customization)) {
      if (value) {
        customizations.push(`${key}: ${value}`);
      }
    }
    return customizations.join(', ');
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    values.formattedUnitPrice = this.getFormattedUnitPrice();
    values.formattedTotalPrice = this.getFormattedTotalPrice();
    values.formattedQuantity = this.getFormattedQuantity();
    values.customizationText = this.getCustomizationText();
    return values;
  }
}
