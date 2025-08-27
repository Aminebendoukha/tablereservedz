import { Request, Response, NextFunction } from 'express';

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logMessage = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      timestamp: new Date().toISOString(),
    };
    
    // Log based on status code
    if (res.statusCode >= 400) {
      console.error('❌ API Error:', logMessage);
    } else if (res.statusCode >= 300) {
      console.warn('⚠️ API Redirect:', logMessage);
    } else {
      console.log('✅ API Success:', logMessage);
    }
  });
  
  next();
};
