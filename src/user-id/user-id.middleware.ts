import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class UserIdMiddleware implements NestMiddleware {
  constructor(private supabase: SupabaseService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    let userId = req.cookies['user_id'] as string | undefined;

    if (!userId) {
      userId = uuidv4();

      await this.supabase.clientRef
        .from('users_settings')
        .insert({ user_id: userId, base_currency: 'USD', favorites: [] });

      res.cookie('user_id', userId, {
        httpOnly: true,
        secure: false,
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });
    }

    req['userId'] = userId;
    next();
  }
}
