import type { Response } from 'express';

/** Every successful response: { success: true, data }. Errors: { success: false, error } (see error handler). */
export function sendOk<T>(res: Response, data: T, status = 200): void {
  res.status(status).json({ success: true, data });
}
