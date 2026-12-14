import { z } from 'zod';

export const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(100),
}).strict();

export const updateStatusSchema = z.object({
    status: z.enum(['ACTIVE', 'INACTIVE']),
}).strict();

export const userIdSchema = z.string().uuid();

export const userFilterSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type UpdateProfileDTO =
    z.infer<typeof updateProfileSchema>;

export type UpdateStatusDTO =
    z.infer<typeof updateStatusSchema>;

export type UserFilterDTO =
    z.infer<typeof userFilterSchema>;