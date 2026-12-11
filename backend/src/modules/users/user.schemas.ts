import { z } from 'zod';

const emptyToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);

export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(1).max(100).optional(),
    phone: z
      .preprocess(
        emptyToNull,
        z
          .string()
          .trim()
          .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number')
          .nullable(),
      )
      .optional(),
    city: z.preprocess(emptyToNull, z.string().trim().max(80).nullable()).optional(),
    state: z.preprocess(emptyToNull, z.string().trim().max(80).nullable()).optional(),
  })
  .strict(); // role, status, email, id etc. are rejected, not silently ignored

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
