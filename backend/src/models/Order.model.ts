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
import { User } from './User.model';
import { Restaurant } from './Restaurant.model';
import { OrderItem } from './OrderItem.model';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum OrderType {
  DINE_IN = 'dine_in',
  TAKEAWAY = 'takeaway',
  DELIVERY = 'delivery',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially_refunded',
}

export enum PaymentMethod {
  CASH = 'cash',
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  MOBILE_PAYMENT = 'mobile_payment',
  ONLINE_PAYMENT = 'online_payment',
  GIFT_CARD = 'gift_card',
}

@Table({
  tableName: 'orders',
  timestamps: true,
})
export class Order extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    unique: true,
  })
  orderNumber!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  userId!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  restaurantId!: string;

  @Column({
    type: DataType.ENUM(...Object.values(OrderStatus)),
    defaultValue: OrderStatus.PENDING,
  })
  status!: OrderStatus;

  @Column({
    type: DataType.ENUM(...Object.values(OrderType)),
    allowNull: false,
  })
  type!: OrderType;

  @Column({
    type: DataType.ENUM(...Object.values(PaymentStatus)),
    defaultValue: PaymentStatus.PENDING,
  })
  paymentStatus!: PaymentStatus;

  @Column({
    type: DataType.ENUM(...Object.values(PaymentMethod)),
    allowNull: true,
  })
  paymentMethod!: PaymentMethod;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  subtotal!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  tax!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  deliveryFee!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  tip!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  total!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  discountAmount!: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  discountCode!: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  estimatedDeliveryTime!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  actualDeliveryTime!: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  deliveryAddress!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  deliveryCity!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  deliveryCountry!: string;

  @Column({
    type: DataType.DECIMAL(10, 8),
    allowNull: true,
  })
  deliveryLatitude!: number;

  @Column({
    type: DataType.DECIMAL(11, 8),
    allowNull: true,
  })
  deliveryLongitude!: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  deliveryInstructions!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  customerName!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  customerPhone!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  customerEmail!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  specialInstructions!: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  confirmedAt!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  preparingAt!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  readyAt!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  outForDeliveryAt!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  deliveredAt!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  cancelledAt!: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  cancelledBy!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  cancellationReason!: string;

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
    type: DataType.STRING(255),
    allowNull: true,
  })
  trackingNumber!: string;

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
  @BelongsTo(() => User, 'userId')
  user!: User;

  @BelongsTo(() => Restaurant, 'restaurantId')
  restaurant!: Restaurant;

  @HasMany(() => OrderItem)
  orderItems!: OrderItem[];

  // Instance methods
  isPending(): boolean {
    return this.status === OrderStatus.PENDING;
  }

  isConfirmed(): boolean {
    return this.status === OrderStatus.CONFIRMED;
  }

  isPreparing(): boolean {
    return this.status === OrderStatus.PREPARING;
  }

  isReady(): boolean {
    return this.status === OrderStatus.READY;
  }

  isOutForDelivery(): boolean {
    return this.status === OrderStatus.OUT_FOR_DELIVERY;
  }

  isDelivered(): boolean {
    return this.status === OrderStatus.DELIVERED;
  }

  isCancelled(): boolean {
    return this.status === OrderStatus.CANCELLED;
  }

  isCompleted(): boolean {
    return this.status === OrderStatus.COMPLETED;
  }

  isPaid(): boolean {
    return this.paymentStatus === PaymentStatus.PAID;
  }

  canBeCancelled(): boolean {
    return this.status === OrderStatus.PENDING || this.status === OrderStatus.CONFIRMED;
  }

  getFormattedTotal(): string {
    return `$${this.total.toFixed(2)}`;
  }

  getFormattedSubtotal(): string {
    return `$${this.subtotal.toFixed(2)}`;
  }

  getEstimatedDeliveryTimeFormatted(): string {
    if (!this.estimatedDeliveryTime) return 'TBD';
    return this.estimatedDeliveryTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getDeliveryDuration(): number {
    if (this.createdAt && this.deliveredAt) {
      return Math.round((this.deliveredAt.getTime() - this.createdAt.getTime()) / (1000 * 60));
    }
    return 0;
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    values.isPending = this.isPending();
    values.isConfirmed = this.isConfirmed();
    values.isPreparing = this.isPreparing();
    values.isReady = this.isReady();
    values.isOutForDelivery = this.isOutForDelivery();
    values.isDelivered = this.isDelivered();
    values.isCancelled = this.isCancelled();
    values.isCompleted = this.isCompleted();
    values.isPaid = this.isPaid();
    values.canBeCancelled = this.canBeCancelled();
    values.formattedTotal = this.getFormattedTotal();
    values.formattedSubtotal = this.getFormattedSubtotal();
    values.estimatedDeliveryTimeFormatted = this.getEstimatedDeliveryTimeFormatted();
    values.deliveryDuration = this.getDeliveryDuration();
    return values;
  }
}
