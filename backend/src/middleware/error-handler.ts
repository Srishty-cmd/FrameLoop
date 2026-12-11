import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError, Errors } from '../lib/errors';
import type { Logger } from '../lib/logger';

export const notFoundHandler: RequestHandler = (_req, _res, next) =>
  next(Errors.notFound('Route not found'));

export function createErrorHandler(logger: Logger): ErrorRequestHandler {
  return (err, req, res, _next) => {
    const requestId = String(req.id ?? '');
    let appError: AppError;

    if (err instanceof AppError) appError = err;
    else if (err?.type === 'entity.parse.failed')
      appError = Errors.validation(undefined, 'Malformed JSON body');
    else if (err?.type === 'entity.too.large')
      appError = new AppError(413, 'VALIDATION_ERROR', 'Request body too large');
    else {
      logger.error({ err, requestId }, 'Unhandled error');
      appError = new AppError(500, 'INTERNAL_ERROR', 'Something went wrong');
    }

    res.status(appError.status).json({
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
        details: appError.details,
        requestId,
      },
    });
  };
}
