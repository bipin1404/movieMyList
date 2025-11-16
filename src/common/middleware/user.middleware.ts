import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class UserMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Mock auth - use x-user-id header or default test user
    const userId = req.header('x-user-id') || process.env.TEST_USER_ID || 'test-user-1';
    (req as any).user = { id: userId };
    next();
  }
}
