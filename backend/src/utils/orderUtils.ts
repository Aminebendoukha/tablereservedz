import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique order number
 * Format: ORD-YYYYMMDD-XXXXX
 */
export function generateOrderNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  
  return `ORD-${year}${month}${day}-${random}`;
}

/**
 * Calculate order total including tax and fees
 */
export function calculateOrderTotal(
  subtotal: number,
  taxRate: number = 0.08,
  deliveryFee: number = 0,
  tip: number = 0,
  discountAmount: number = 0
): {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  tip: number;
  discountAmount: number;
  total: number;
} {
  const tax = subtotal * taxRate;
  const total = subtotal + tax + deliveryFee + tip - discountAmount;

  return {
    subtotal,
    tax,
    deliveryFee,
    tip,
    discountAmount,
    total: Math.max(0, total), // Ensure total is never negative
  };
}

/**
 * Estimate delivery time based on restaurant and order details
 */
export function estimateDeliveryTime(
  preparationTime: number,
  distance: number,
  isPeakHours: boolean = false
): Date {
  const now = new Date();
  
  // Base delivery time (30 minutes)
  let deliveryTime = 30;
  
  // Add preparation time
  deliveryTime += preparationTime;
  
  // Add travel time (5 minutes per km)
  deliveryTime += Math.ceil(distance * 5);
  
  // Add peak hours penalty (20% more time)
  if (isPeakHours) {
    deliveryTime = Math.ceil(deliveryTime * 1.2);
  }
  
  // Add buffer time (10 minutes)
  deliveryTime += 10;
  
  const estimatedTime = new Date(now.getTime() + deliveryTime * 60 * 1000);
  return estimatedTime;
}

/**
 * Calculate delivery fee based on distance
 */
export function calculateDeliveryFee(
  distance: number,
  baseFee: number = 3.99,
  perKmRate: number = 0.50,
  maxFee: number = 15.00
): number {
  const fee = baseFee + (distance * perKmRate);
  return Math.min(fee, maxFee);
}

/**
 * Validate order data
 */
export function validateOrderData(orderData: any): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!orderData.restaurantId) {
    errors.push('Restaurant ID is required');
  }

  if (!orderData.userId) {
    errors.push('User ID is required');
  }

  if (!orderData.items || orderData.items.length === 0) {
    errors.push('Order must contain at least one item');
  }

  if (orderData.items) {
    orderData.items.forEach((item: any, index: number) => {
      if (!item.menuItemId) {
        errors.push(`Item ${index + 1}: Menu item ID is required`);
      }
      if (!item.quantity || item.quantity < 1) {
        errors.push(`Item ${index + 1}: Valid quantity is required`);
      }
      if (!item.unitPrice || item.unitPrice < 0) {
        errors.push(`Item ${index + 1}: Valid unit price is required`);
      }
    });
  }

  if (orderData.type === 'delivery') {
    if (!orderData.deliveryAddress) {
      errors.push('Delivery address is required for delivery orders');
    }
    if (!orderData.deliveryLatitude || !orderData.deliveryLongitude) {
      errors.push('Delivery coordinates are required for delivery orders');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Generate order tracking number
 */
export function generateTrackingNumber(): string {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TRK-${random}`;
}

/**
 * Calculate order statistics
 */
export function calculateOrderStats(orders: any[]): {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  completedOrders: number;
  cancelledOrders: number;
  completionRate: number;
} {
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const completedOrders = orders.filter(order => order.status === 'completed').length;
  const cancelledOrders = orders.filter(order => order.status === 'cancelled').length;
  const completionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

  return {
    totalOrders,
    totalRevenue,
    averageOrderValue,
    completedOrders,
    cancelledOrders,
    completionRate,
  };
}

/**
 * Get order status color for UI
 */
export function getOrderStatusColor(status: string): string {
  const statusColors: { [key: string]: string } = {
    pending: '#FFA500',
    confirmed: '#007BFF',
    preparing: '#17A2B8',
    ready: '#28A745',
    out_for_delivery: '#FFC107',
    delivered: '#28A745',
    cancelled: '#DC3545',
    completed: '#6C757D',
  };

  return statusColors[status] || '#6C757D';
}

/**
 * Get order status text for UI
 */
export function getOrderStatusText(status: string): string {
  const statusTexts: { [key: string]: string } = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    completed: 'Completed',
  };

  return statusTexts[status] || 'Unknown';
}

/**
 * Format order date for display
 */
export function formatOrderDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Check if order can be cancelled
 */
export function canCancelOrder(order: any): boolean {
  const cancellableStatuses = ['pending', 'confirmed'];
  return cancellableStatuses.includes(order.status);
}

/**
 * Check if order can be modified
 */
export function canModifyOrder(order: any): boolean {
  const modifiableStatuses = ['pending', 'confirmed'];
  return modifiableStatuses.includes(order.status);
}
