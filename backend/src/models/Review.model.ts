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
import { MenuItem } from './MenuItem.model';

export enum ReviewType {
  RESTAURANT = 'restaurant',
  MENU_ITEM = 'menu_item',
}

export enum ReviewStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  HIDDEN = 'hidden',
}

@Table({
  tableName: 'reviews',
  timestamps: true,
})
export class Review extends Model {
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
    type: DataType.ENUM(...Object.values(ReviewType)),
    allowNull: false,
  })
  type!: ReviewType;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  targetId!: string; // restaurantId or menuItemId

  @Column({
    type: DataType.DECIMAL(3, 2),
    allowNull: false,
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
  comment!: string;

  @Column({
    type: DataType.ENUM(...Object.values(ReviewStatus)),
    defaultValue: ReviewStatus.PENDING,
  })
  status!: ReviewStatus;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
  })
  images!: string[];

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  ratings!: object; // Detailed ratings like food, service, ambiance, etc.

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isVerified!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isHelpful!: boolean;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  helpfulCount!: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  replyCount!: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  approvedAt!: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  approvedBy!: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  rejectedAt!: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  rejectedBy!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  rejectionReason!: string;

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

  @BelongsTo(() => Restaurant, 'targetId')
  restaurant!: Restaurant;

  @BelongsTo(() => MenuItem, 'targetId')
  menuItem!: MenuItem;

  // Instance methods
  isApproved(): boolean {
    return this.status === ReviewStatus.APPROVED;
  }

  isPending(): boolean {
    return this.status === ReviewStatus.PENDING;
  }

  isRejected(): boolean {
    return this.status === ReviewStatus.REJECTED;
  }

  isHidden(): boolean {
    return this.status === ReviewStatus.HIDDEN;
  }

  getRatingStars(): string {
    const fullStars = Math.floor(this.rating);
    const hasHalfStar = this.rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return '★'.repeat(fullStars) + (hasHalfStar ? '☆' : '') + '☆'.repeat(emptyStars);
  }

  getRatingText(): string {
    if (this.rating >= 4.5) return 'Excellent';
    if (this.rating >= 4.0) return 'Very Good';
    if (this.rating >= 3.5) return 'Good';
    if (this.rating >= 3.0) return 'Average';
    if (this.rating >= 2.0) return 'Below Average';
    return 'Poor';
  }

  getFormattedDate(): string {
    return this.createdAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  getRelativeTime(): string {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - this.createdAt.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)}mo ago`;
    return `${Math.floor(diffInSeconds / 31536000)}y ago`;
  }

  toJSON(): any {
    const values = Object.assign({}, this.get());
    values.isApproved = this.isApproved();
    values.isPending = this.isPending();
    values.isRejected = this.isRejected();
    values.isHidden = this.isHidden();
    values.ratingStars = this.getRatingStars();
    values.ratingText = this.getRatingText();
    values.formattedDate = this.getFormattedDate();
    values.relativeTime = this.getRelativeTime();
    return values;
  }
}
