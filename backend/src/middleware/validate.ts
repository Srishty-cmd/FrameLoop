import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { Errors } from '../lib/errors';

interface Schemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

/** Validated query/params are exposed on res.locals.validated (Express 5 makes req.query read-only). */
export function validate(schemas: Schemas): RequestHandler {
  return (req, res, next) => {
    const issues: { in: string; path: string; message: string }[] = [];
    const validated: Record<string, unknown> = {};
    for (const key of ['body', 'query', 'params'] as const) {
      const schema = schemas[key];
      if (!schema) continue;
      const result = schema.safeParse(req[key] ?? {});
      if (result.success) validated[key] = result.data;
      else
        for (const i of result.error.issues)
          issues.push({ in: key, path: i.path.join('.'), message: i.message });
    }
    if (issues.length) return next(Errors.validation(issues));
    if (validated.body !== undefined) req.body = validated.body;
    res.locals.validated = validated;
    next();
  };
}
