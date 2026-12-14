import { UserRepository } from './user.repository.js';

import type {
    UserFilterDTO,
    UpdateProfileDTO,
    UpdateStatusDTO,
} from './user.schema.js';

import { AppException } from
    '../../shared/exceptions/app.exception.js';

type UserRepositoryContract = Pick<
    UserRepository,
    'findPublicById' |
    'findAll' |
    'count' |
    'updateProfile' |
    'updateCustomerStatus'
>;

export class UserService {
    constructor(
        private readonly userRepository: UserRepositoryContract
    ) {}

    async findAll(filters: UserFilterDTO) {
        const { page, limit } = filters;

        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
            this.userRepository.findAll(skip, limit),
            this.userRepository.count(),
        ]);

        return {
            data: users,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findById(id: string) {
        const user =
            await this.userRepository.findPublicById(id);

        if (!user) {
            throw new AppException(404, 'User not found');
        }

        return user;
    }

    async updateProfile(
        id: string,
        data: UpdateProfileDTO
    ) {
        await this.findById(id);

        return this.userRepository.updateProfile(
            id,
            data.name
        );
    }

    async updateStatus(
        id: string,
        data: UpdateStatusDTO
    ) {
        const user = await this.findById(id);

        if (user.role !== 'CUSTOMER') {
            throw new AppException(
                403,
                'Only customer accounts can be modified'
            );
        }

        const result =
            await this.userRepository.updateCustomerStatus(
                id,
                data.status
            );

        if (result.count === 0) {
            throw new AppException(
                409,
                'Unable to update account status'
            );
        }

        return this.findById(id);
    }
}