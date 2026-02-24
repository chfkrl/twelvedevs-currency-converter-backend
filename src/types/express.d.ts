import 'express';

declare module 'express' {
  interface Request {
    userId?: string;
    user_id?: string;
  }
}
