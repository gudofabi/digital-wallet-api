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
    /**
     * Creates the user service with its persistence dependency.
     * @param userRepository - Repository for public account reads and updates.
     */
    constructor(
        private readonly userRepository: UserRepositoryContract
    ) {}

    /**
     * Loads a page of accounts and calculates pagination metadata.
     * @param filters - Validated page (starting at 1) and limit (1 through 100).
     * @returns Public user data and page, limit, total, and totalPages metadata.
     */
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

    /**
     * Retrieves an existing account without its password hash.
     * @param id - Identifier of the account to retrieve.
     * @returns Public account fields.
     * @throws {AppException} When the account does not exist (404).
     */
    async findById(id: string) {
        const user =
            await this.userRepository.findPublicById(id);

        if (!user) {
            throw new AppException(404, 'User not found');
        }

        return user;
    }

    /**
     * Checks that an account exists, then changes its display name.
     * @param id - Authenticated user's identifier, supplied by the controller.
     * @param data - Validated profile body containing only name.
     * @returns The updated account without its password hash.
     * @throws {AppException} When the account does not exist (404).
     */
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

    /**
     * Changes a customer's status; route middleware requires an administrator.
     * @param id - Identifier of the customer account to update.
     * @param data - Validated body containing status: ACTIVE or INACTIVE.
     * @returns The updated public account fields.
     * @throws {AppException} For missing accounts (404), non-customers (403),
     * or a target that no longer matches the customer update condition (409).
     */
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
