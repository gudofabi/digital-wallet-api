import { prisma } from '../../database/prisma.js';

type CreateUserData = {
    name: string;
    email: string;
    passwordHash: string;
};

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
    async findByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
        });
    }

    async findById(id: string) {
        return prisma.user.findUnique({
            where: { id },
        });
    }

    async create(data: CreateUserData) {
        return prisma.user.create({
            data,
        });
    }

    async findPublicById(id: string) {
        return prisma.user.findUnique({
            where: { id },
            select: publicUserSelect,
        });
    }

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

    async count() {
        return prisma.user.count();
    }

    async updateProfile(id: string, name: string) {
        return prisma.user.update({
            where: { id },
            data: { name },
            select: publicUserSelect,
        });
    }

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