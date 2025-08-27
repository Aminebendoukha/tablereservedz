import nodemailer from 'nodemailer';
import { readFileSync } from 'fs';
import { join } from 'path';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  private async sendEmail(to: string, subject: string, html: string, text?: string) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'TableReserveDZ <noreply@tablereservedz.com>',
        to,
        subject,
        html,
        text,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent: %s', info.messageId);
      return info;
    } catch (error) {
      console.error('Email sending failed:', error);
      throw error;
    }
  }

  private getEmailTemplate(templateName: string, data: any): string {
    try {
      const templatePath = join(__dirname, '../templates/emails', `${templateName}.html`);
      let template = readFileSync(templatePath, 'utf8');

      // Replace placeholders with actual data
      Object.keys(data).forEach(key => {
        const placeholder = new RegExp(`{{${key}}}`, 'g');
        template = template.replace(placeholder, data[key]);
      });

      return template;
    } catch (error) {
      console.error(`Template ${templateName} not found, using fallback`);
      return this.getFallbackTemplate(templateName, data);
    }
  }

  private getFallbackTemplate(templateName: string, data: any): string {
    const baseTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>TableReserveDZ</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>TableReserveDZ</h1>
          </div>
          <div class="content">
            ${data.content || 'Email content goes here'}
          </div>
          <div class="footer">
            <p>&copy; 2024 TableReserveDZ. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return baseTemplate.replace('{{content}}', data.content || '');
  }

  async sendVerificationEmail(email: string, firstName: string, token: string): Promise<void> {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
    
    const data = {
      firstName,
      verificationUrl,
      content: `
        <h2>Welcome to TableReserveDZ!</h2>
        <p>Hi ${firstName},</p>
        <p>Thank you for registering with TableReserveDZ. To complete your registration, please verify your email address by clicking the button below:</p>
        <p style="text-align: center;">
          <a href="${verificationUrl}" class="button">Verify Email Address</a>
        </p>
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p>${verificationUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <p>If you didn't create an account with TableReserveDZ, please ignore this email.</p>
      `
    };

    const html = this.getEmailTemplate('verification', data);
    const text = `Welcome to TableReserveDZ! Please verify your email by visiting: ${verificationUrl}`;

    await this.sendEmail(email, 'Verify Your Email - TableReserveDZ', html, text);
  }

  async sendPasswordResetEmail(email: string, firstName: string, token: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
    
    const data = {
      firstName,
      resetUrl,
      content: `
        <h2>Password Reset Request</h2>
        <p>Hi ${firstName},</p>
        <p>We received a request to reset your password for your TableReserveDZ account. Click the button below to reset your password:</p>
        <p style="text-align: center;">
          <a href="${resetUrl}" class="button">Reset Password</a>
        </p>
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p>${resetUrl}</p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
      `
    };

    const html = this.getEmailTemplate('password-reset', data);
    const text = `Password Reset Request - Click here to reset your password: ${resetUrl}`;

    await this.sendEmail(email, 'Reset Your Password - TableReserveDZ', html, text);
  }

  async sendReservationConfirmation(email: string, firstName: string, reservationData: any): Promise<void> {
    const data = {
      firstName,
      restaurantName: reservationData.restaurantName,
      reservationDate: new Date(reservationData.reservationDate).toLocaleDateString(),
      reservationTime: reservationData.reservationTime,
      partySize: reservationData.partySize,
      reservationNumber: reservationData.id,
      content: `
        <h2>Reservation Confirmed!</h2>
        <p>Hi ${firstName},</p>
        <p>Your reservation has been confirmed. Here are the details:</p>
        <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Restaurant:</strong> ${reservationData.restaurantName}</p>
          <p><strong>Date:</strong> ${new Date(reservationData.reservationDate).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${reservationData.reservationTime}</p>
          <p><strong>Party Size:</strong> ${reservationData.partySize} people</p>
          <p><strong>Reservation #:</strong> ${reservationData.id}</p>
        </div>
        <p>We look forward to serving you!</p>
      `
    };

    const html = this.getEmailTemplate('reservation-confirmation', data);
    const text = `Reservation Confirmed - ${reservationData.restaurantName} on ${new Date(reservationData.reservationDate).toLocaleDateString()} at ${reservationData.reservationTime}`;

    await this.sendEmail(email, 'Reservation Confirmed - TableReserveDZ', html, text);
  }

  async sendOrderConfirmation(email: string, firstName: string, orderData: any): Promise<void> {
    const data = {
      firstName,
      orderNumber: orderData.orderNumber,
      restaurantName: orderData.restaurantName,
      total: `$${orderData.total.toFixed(2)}`,
      estimatedDelivery: orderData.estimatedDeliveryTime ? new Date(orderData.estimatedDeliveryTime).toLocaleTimeString() : 'TBD',
      content: `
        <h2>Order Confirmed!</h2>
        <p>Hi ${firstName},</p>
        <p>Your order has been confirmed and is being prepared. Here are the details:</p>
        <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Order #:</strong> ${orderData.orderNumber}</p>
          <p><strong>Restaurant:</strong> ${orderData.restaurantName}</p>
          <p><strong>Total:</strong> ${data.total}</p>
          <p><strong>Estimated Delivery:</strong> ${data.estimatedDelivery}</p>
        </div>
        <p>We'll notify you when your order is ready!</p>
      `
    };

    const html = this.getEmailTemplate('order-confirmation', data);
    const text = `Order Confirmed - ${orderData.orderNumber} from ${orderData.restaurantName}`;

    await this.sendEmail(email, 'Order Confirmed - TableReserveDZ', html, text);
  }

  async sendOrderStatusUpdate(email: string, firstName: string, orderData: any): Promise<void> {
    const data = {
      firstName,
      orderNumber: orderData.orderNumber,
      status: orderData.status,
      content: `
        <h2>Order Status Update</h2>
        <p>Hi ${firstName},</p>
        <p>Your order status has been updated:</p>
        <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Order #:</strong> ${orderData.orderNumber}</p>
          <p><strong>Status:</strong> ${orderData.status}</p>
        </div>
        <p>Thank you for choosing TableReserveDZ!</p>
      `
    };

    const html = this.getEmailTemplate('order-status-update', data);
    const text = `Order Status Update - ${orderData.orderNumber} is now ${orderData.status}`;

    await this.sendEmail(email, 'Order Status Update - TableReserveDZ', html, text);
  }

  async sendWelcomeEmail(email: string, firstName: string): Promise<void> {
    const data = {
      firstName,
      content: `
        <h2>Welcome to TableReserveDZ!</h2>
        <p>Hi ${firstName},</p>
        <p>Welcome to TableReserveDZ! We're excited to have you on board.</p>
        <p>With TableReserveDZ, you can:</p>
        <ul>
          <li>Discover amazing restaurants in your area</li>
          <li>Make table reservations with ease</li>
          <li>Order delicious food for delivery or pickup</li>
          <li>Read and write reviews</li>
          <li>Earn rewards and discounts</li>
        </ul>
        <p>Start exploring restaurants and making reservations today!</p>
      `
    };

    const html = this.getEmailTemplate('welcome', data);
    const text = `Welcome to TableReserveDZ! Start exploring restaurants and making reservations today.`;

    await this.sendEmail(email, 'Welcome to TableReserveDZ!', html, text);
  }

  async sendNewsletter(email: string, firstName: string, newsletterData: any): Promise<void> {
    const data = {
      firstName,
      content: newsletterData.content || 'Check out our latest updates and offers!'
    };

    const html = this.getEmailTemplate('newsletter', data);
    const text = newsletterData.text || 'Check out our latest updates and offers!';

    await this.sendEmail(email, newsletterData.subject || 'TableReserveDZ Newsletter', html, text);
  }
}
