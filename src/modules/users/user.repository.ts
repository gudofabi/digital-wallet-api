import { prisma } from '../../database/prisma.js';

type CreateUserData = {
    name: string;
    email: string;
    passwordHash: string;
};

export class UserRepository {
    /**
     * Finds a user by their unique email address.
     * @param email - The email address to look up.
     * @returns The matching user, including their password hash, or null.
     */
    async findByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
        });
    }

    /**
     * Finds a user by their unique identifier.
     * @param id - The user's database identifier.
     * @returns The matching user, including their password hash, or null.
     */
    async findById(id: string) {
        return prisma.user.findUnique({
            where: { id },
        });
    }

    /**
     * Creates a user with an already hashed password.
     * @param data - The user's name, email address, and passwordHash.
     * @returns The saved user record, including its generated fields.
     */
    async create(data: CreateUserData) {
        return prisma.user.create({
            data,
        });
    }
}
