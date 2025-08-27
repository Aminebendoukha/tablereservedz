import {
  Table,
  Column,
  Model,
  DataType,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { User } from './User.model';
import { Restaurant } from './Restaurant.model';

export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  NO_SHOW = 'no_show',
  EXPIRED = 'expired',
}

export enum ReservationType {
  DINE_IN = 'dine_in',
  TAKEAWAY = 'takeaway',
  DELIVERY = 'delivery',
  PRIVATE_EVENT = 'private_event',
}

@Table({
  tableName: 'reservations',
  timestamps: true,
})
export class Reservation extends Model {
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
  userId!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  restaurantId!: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  reservationDate!: Date;

  @Column({
    type: DataType.TIME,
    allowNull: false,
  })
  reservationTime!: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 20,
    },
  })
  partySize!: number;

  @Column({
    type: DataType.ENUM(...Object.values(ReservationStatus)),
    defaultValue: ReservationStatus.PENDING,
  })
  status!: ReservationStatus;

  @Column({
    type: DataType.ENUM(...Object.values(ReservationType)),
    defaultValue: ReservationType.DINE_IN,
  })
  type!: ReservationType;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  specialRequests!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  tableNumber!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  contactName!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  contactPhone!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  contactEmail!: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  depositAmount!: number;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isDepositPaid!: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  confirmedAt!: Date;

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
    type: DataType.DATE,
    allowNull: true,
  })
  completedAt!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  checkInTime!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  checkOutTime!: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  actualPartySize!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  totalBill!: number;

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
  @BelongsTo(() => User, 'userId')
  user!: User;

  @BelongsTo(() => Restaurant, 'restaurantId')
  restaurant!: Restaurant;

  // Instance methods
  isConfirmed(): boolean {
    return this.status === ReservationStatus.CONFIRMED;
  }

  isCancelled(): boolean {
    return this.status === ReservationStatus.CANCELLED;
  }

  isCompleted(): boolean {
    return this.status === ReservationStatus.COMPLETED;
  }

  isExpired(): boolean {
    const now = new Date();
    const reservationDateTime = new Date(this.reservationDate);
    const [hours, minutes] = this.reservationTime.split(':');
    reservationDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    return now > reservationDateTime && this.status === ReservationStatus.PENDING;
  }

  canBeCancelled(): boolean {
    const now = new Date();
    const reservationDateTime = new Date(this.reservationDate);
    const [hours, minutes] = this.reservationTime.split(':');
    reservationDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    // Can cancel up to 2 hours before reservation
    const twoHoursBefore = new Date(reservationDateTime.getTime() - 2 * 60 * 60 * 1000);
    
    return now < twoHoursBefore && 
           (this.status === ReservationStatus.PENDING || this.status === ReservationStatus.CONFIRMED);
  }

  getFormattedDateTime(): string {
    const date = new Date(this.reservationDate);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    return `${date.toLocaleDateString('en-US', options)} at ${this.reservationTime}`;
  }

  getDuration(): number {
    if (this.checkInTime && this.checkOutTime) {
      return Math.round((this.checkOutTime.getTime() - this.checkInTime.getTime()) / (1000 * 60));
    }
    return 0;
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    values.isConfirmed = this.isConfirmed();
    values.isCancelled = this.isCancelled();
    values.isCompleted = this.isCompleted();
    values.isExpired = this.isExpired();
    values.canBeCancelled = this.canBeCancelled();
    values.formattedDateTime = this.getFormattedDateTime();
    values.duration = this.getDuration();
    return values;
  }
}
