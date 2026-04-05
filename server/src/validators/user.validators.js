import { z } from 'zod';

export const userCreateSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum(['student', 'faculty', 'admin']),
  department: z.string().min(2).max(120),
  isActive: z.boolean().optional().default(true),
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(100).optional(),
  role: z.enum(['student', 'faculty', 'admin']),
  department: z.string().min(2).max(120),
  isActive: z.boolean(),
});