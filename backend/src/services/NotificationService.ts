import { Server } from 'socket.io';

export class NotificationService {
  private io: Server;

  constructor(io: Server) {
    this.io = io;
  }

  async sendNotification(userId: string, title: string, message: string, type: string = 'info'): Promise<boolean> {
    try {
      this.io.to(`user-${userId}`).emit('notification', {
        title,
        message,
        type,
        timestamp: new Date().toISOString(),
      });
      
      console.log(`Notification sent to user ${userId}: ${title} - ${message}`);
      return true;
    } catch (error) {
      console.error('Notification sending failed:', error);
      return false;
    }
  }

  async sendOrderUpdate(userId: string, orderId: string, status: string): Promise<boolean> {
    const title = 'Order Update';
    const message = `Your order #${orderId} status has been updated to: ${status}`;
    return this.sendNotification(userId, title, message, 'order');
  }

  async sendReservationUpdate(userId: string, reservationId: string, status: string): Promise<boolean> {
    const title = 'Reservation Update';
    const message = `Your reservation #${reservationId} status has been updated to: ${status}`;
    return this.sendNotification(userId, title, message, 'reservation');
  }
}
