import { z } from 'zod';

const passwordSchema = z.string()
    .min(8)
    .refine(
        value => Buffer.byteLength(value, 'utf8') <= 72,
        'Password must not exceed 72 bytes'
    );

export const registerSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().toLowerCase(),
    password: passwordSchema,
});

export const loginSchema = z.object({
    email: z.string().trim().email().toLowerCase(),
    password: passwordSchema,
});

export type RegisterDTO = z.infer<typeof registerSchema>;

export type LoginDTO = z.infer<typeof loginSchema>;