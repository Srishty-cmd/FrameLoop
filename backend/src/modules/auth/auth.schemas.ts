import { z } from 'zod';

const email = z.string().trim().toLowerCase().email().max(254);

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

// .strict(): any extra key (e.g. `role: "ADMIN"`) is a 400, never silently accepted.
export const registerSchema = z
  .object({ email, password: passwordSchema, fullName: z.string().trim().min(1).max(100) })
  .strict();

export const loginSchema = z.object({ email, password: z.string().min(1).max(200) }).strict();
export const emailSchema = z.object({ email }).strict();
export const resetPasswordSchema = z
  .object({ accessToken: z.string().min(10), password: passwordSchema })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
