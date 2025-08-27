import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  CreatedAt,
  UpdatedAt,
  BeforeCreate,
  BeforeUpdate,
} from 'sequelize-typescript';
import bcrypt from 'bcryptjs';
import { Reservation } from './Reservation.model';
import { Order } from './Order.model';
import { Review } from './Review.model';

export enum UserRole {
  CUSTOMER = 'customer',
  RESTAURANT_OWNER = 'restaurant_owner',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
}

@Table({
  tableName: 'users',
  timestamps: true,
})
export class User extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id!: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  firstName!: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  lastName!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  })
  email!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
    unique: true,
  })
  phone!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  password!: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserRole)),
    defaultValue: UserRole.CUSTOMER,
  })
  role!: UserRole;

  @Column({
    type: DataType.ENUM(...Object.values(UserStatus)),
    defaultValue: UserStatus.PENDING_VERIFICATION,
  })
  status!: UserStatus;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  avatar!: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  emailVerifiedAt!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  phoneVerifiedAt!: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  address!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  city!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  country!: string;

  @Column({
    type: DataType.DECIMAL(10, 8),
    allowNull: true,
  })
  latitude!: number;

  @Column({
    type: DataType.DECIMAL(11, 8),
    allowNull: true,
  })
  longitude!: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  refreshToken!: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  lastLoginAt!: Date;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  preferences!: object;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @HasMany(() => Reservation)
  reservations!: Reservation[];

  @HasMany(() => Order)
  orders!: Order[];

  @HasMany(() => Review)
  reviews!: Review[];

  // Hooks
  @BeforeCreate
  @BeforeUpdate
  static async hashPassword(instance: User) {
    if (instance.changed('password')) {
      const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
      instance.password = await bcrypt.hash(instance.password, saltRounds);
    }
  }

  // Instance methods
  async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  isVerified(): boolean {
    return !!this.emailVerifiedAt;
  }

  isActive(): boolean {
    return this.status === UserStatus.ACTIVE;
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    delete values.password;
    delete values.refreshToken;
    return values;
  }
}
