import {
  Table,
  Column,
  Model,
  DataType,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { Restaurant } from './Restaurant.model';

export enum DayOfWeek {
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
  SUNDAY = 0,
}

@Table({
  tableName: 'operating_hours',
  timestamps: true,
})
export class OperatingHours extends Model {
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
  restaurantId!: string;

  @Column({
    type: DataType.ENUM(...Object.values(DayOfWeek)),
    allowNull: false,
  })
  dayOfWeek!: DayOfWeek;

  @Column({
    type: DataType.TIME,
    allowNull: true,
  })
  openTime!: string;

  @Column({
    type: DataType.TIME,
    allowNull: true,
  })
  closeTime!: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isClosed!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  is24Hours!: boolean;

  @Column({
    type: DataType.ARRAY(DataType.JSONB),
    allowNull: true,
  })
  breakTimes!: object[]; // Array of break time objects

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  specialHours!: string; // For special occasions

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive!: boolean;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => Restaurant, 'restaurantId')
  restaurant!: Restaurant;

  // Instance methods
  getDayName(): string {
    const dayNames = {
      [DayOfWeek.SUNDAY]: 'Sunday',
      [DayOfWeek.MONDAY]: 'Monday',
      [DayOfWeek.TUESDAY]: 'Tuesday',
      [DayOfWeek.WEDNESDAY]: 'Wednesday',
      [DayOfWeek.THURSDAY]: 'Thursday',
      [DayOfWeek.FRIDAY]: 'Friday',
      [DayOfWeek.SATURDAY]: 'Saturday',
    };
    return dayNames[this.dayOfWeek];
  }

  getShortDayName(): string {
    const dayNames = {
      [DayOfWeek.SUNDAY]: 'Sun',
      [DayOfWeek.MONDAY]: 'Mon',
      [DayOfWeek.TUESDAY]: 'Tue',
      [DayOfWeek.WEDNESDAY]: 'Wed',
      [DayOfWeek.THURSDAY]: 'Thu',
      [DayOfWeek.FRIDAY]: 'Fri',
      [DayOfWeek.SATURDAY]: 'Sat',
    };
    return dayNames[this.dayOfWeek];
  }

  getFormattedHours(): string {
    if (this.isClosed) return 'Closed';
    if (this.is24Hours) return '24 Hours';
    if (this.openTime && this.closeTime) {
      return `${this.openTime} - ${this.closeTime}`;
    }
    return 'Hours not set';
  }

  isCurrentlyOpen(): boolean {
    if (this.isClosed || !this.isActive) return false;
    if (this.is24Hours) return true;

    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

    if (currentDay !== this.dayOfWeek) return false;

    if (!this.openTime || !this.closeTime) return false;

    return currentTime >= this.openTime && currentTime <= this.closeTime;
  }

  getNextOpenTime(): string | null {
    if (this.isClosed || this.is24Hours) return null;
    return this.openTime || null;
  }

  getNextCloseTime(): string | null {
    if (this.isClosed || this.is24Hours) return null;
    return this.closeTime || null;
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    values.dayName = this.getDayName();
    values.shortDayName = this.getShortDayName();
    values.formattedHours = this.getFormattedHours();
    values.isCurrentlyOpen = this.isCurrentlyOpen();
    values.nextOpenTime = this.getNextOpenTime();
    values.nextCloseTime = this.getNextCloseTime();
    return values;
  }
}
