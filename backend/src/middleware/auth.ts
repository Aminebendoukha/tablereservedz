import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model';

interface AuthenticatedRequest extends Request {
  user?: any;
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        status: 'error',
        message: 'Access token is required',
      });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    // Get user from database to ensure they still exist and are active
    const user = await User.findByPk(decoded.userId);
    
    if (!user) {
      res.status(401).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    if (!user.is_active) {
      res.status(401).json({
        status: 'error',
        message: 'User account is deactivated',
      });
      return;
    }

    // Attach user to request object
    req.user = {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        status: 'error',
        message: 'Invalid or expired token',
      });
    } else {
      res.status(500).json({
        status: 'error',
        message: 'Authentication error',
      });
    }
  }
};

export const authenticateAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authenticateToken(req, res, () => {
      if (req.user && req.user.role === 'admin') {
        next();
      } else {
        res.status(403).json({
          status: 'error',
          message: 'Admin access required',
        });
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Authentication error',
    });
  }
};

export const authenticateRestaurantOwner = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authenticateToken(req, res, () => {
      if (req.user && (req.user.role === 'admin' || req.user.role === 'restaurant_owner')) {
        next();
      } else {
        res.status(403).json({
          status: 'error',
          message: 'Restaurant owner access required',
        });
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Authentication error',
    });
  }
};
