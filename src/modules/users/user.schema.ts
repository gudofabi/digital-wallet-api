import { z } from 'zod';

// Only name can be edited; extra fields such as role or email produce a 422 response.
export const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(100),
}).strict();

// Status changes accept exactly one field and the two supported account states.
export const updateStatusSchema = z.object({
    status: z.enum(['ACTIVE', 'INACTIVE']),
}).strict();

// Validate route identifiers before querying the database.
export const userIdSchema = z.string().uuid();

// Query strings become positive integers; omitted values default to page 1, limit 10.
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
