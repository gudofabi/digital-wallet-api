import { prisma } from '../../database/prisma.js';

type CreateUserData = {
    name: string;
    email: string;
    passwordHash: string;
};

// Shared projection keeps password hashes out of profile and administration responses.
const publicUserSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    status: true,
    createdAt: true,
    updatedAt: true,
} as const;

export class UserRepository {
    /**
     * Finds a full user record for authentication, including its password hash.
     * @param email - Email address to look up.
     * @returns The matching user, or null if no account exists.
     */
    async findByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
        });
    }

    /**
     * Finds a full user record, including its password hash.
     * @param id - User's database identifier.
     * @returns The matching user, or null.
     */
    async findById(id: string) {
        return prisma.user.findUnique({
            where: { id },
        });
    }

    /**
     * Creates an account using the database's default role and status.
     * @param data - Name, email, and an already hashed password.
     * @returns The saved user record, including its password hash.
     */
    async create(data: CreateUserData) {
        return prisma.user.create({
            data,
        });
    }

    /**
     * Finds a user without exposing their password hash.
     * @param id - User's database identifier.
     * @returns Public account fields, or null if the account does not exist.
     */
    async findPublicById(id: string) {
        return prisma.user.findUnique({
            where: { id },
            select: publicUserSelect,
        });
    }

    /**
     * Lists users newest first, using the id to break creation-time ties.
     * @param skip - Number of records to skip before collecting results.
     * @param take - Maximum number of users to return.
     * @returns User records without password hashes.
     */
    async findAll(skip: number, take: number) {
        return prisma.user.findMany({
            skip,
            take,
            select: publicUserSelect,
            orderBy: [
                { createdAt: 'desc' },
                { id: 'desc' },
            ],
        });
    }

    /** Counts all accounts for pagination metadata. Takes no parameters. */
    async count() {
        return prisma.user.count();
    }

    /**
     * Updates an account's display name.
     * @param id - Identifier of the account to update.
     * @param name - Validated, trimmed display name.
     * @returns The updated account without its password hash.
     */
    async updateProfile(id: string, name: string) {
        return prisma.user.update({
            where: { id },
            data: { name },
            select: publicUserSelect,
        });
    }

    /**
     * Updates status only while the target account has the CUSTOMER role.
     * @param id - Identifier of the customer account to update.
     * @param status - ACTIVE to enable access or INACTIVE to disable access.
     * @returns An update result whose count is zero if no customer matched.
     */
    async updateCustomerStatus(
        id: string,
        status: 'ACTIVE' | 'INACTIVE'
    ) {
        return prisma.user.updateMany({
            where: {
                id,
                role: 'CUSTOMER',
            },
            data: { status },
        });
    }
}
