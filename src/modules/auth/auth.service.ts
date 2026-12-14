import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { env } from '../../config/env.js';
import { UserRepository } from '../users/user.repository.js';
import { AppException } from '../../shared/exceptions/app.exception.js';
import { RegisterDTO, LoginDTO } from './auth.schema.js';

type UserRepositoryContract = Pick<
    UserRepository,
    'findByEmail' | 'create'
>;

export class AuthService {
    /**
     * Creates the authentication service with its user persistence dependency.
     * @param userRepository - Repository providing email lookup and user creation.
     */
    constructor(
        private readonly userRepository: UserRepositoryContract
    ) {}

    /**
     * Registers a user after checking email availability and hashing the password.
     * @param data - Validated registration fields: name, email, and plain-text password.
     * @returns The new user's id, name, email, and role.
     * @throws {AppException} When the email address is already registered (409).
     */
    async register(data: RegisterDTO) {
        const existingUser =
            await this.userRepository.findByEmail(data.email);

        if (existingUser) {
            throw new AppException(
                409,
                'Email already registered'
            );
        }

        const passwordHash = await bcrypt.hash(
            data.password,
            12
        );

        const user = await this.userRepository.create({
            name: data.name,
            email: data.email,
            passwordHash,
        });

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        };
    }

    /**
     * Verifies an active user's credentials and issues a 15-minute access token.
     * @param data - Validated login fields: email and plain-text password.
     * @returns The access token, token type, lifetime in seconds, and user details.
     * @throws {AppException} When credentials are invalid or the user is inactive (401).
     */
    async login(data: LoginDTO) {
        const user =
            await this.userRepository.findByEmail(data.email);

        if (!user) {
            throw new AppException(401, 'Invalid credentials');
        }

        const validPassword = await bcrypt.compare(
            data.password,
            user.passwordHash
        );

        if (!validPassword || user.status !== 'ACTIVE') {
            throw new AppException(401, 'Invalid credentials');
        }

        const accessToken = jwt.sign(
            {
                sub: user.id,
            },
            env.jwt.secret,
            {
                algorithm: 'HS256',
                expiresIn: '15m',
            }
        );

        return {
            accessToken,
            tokenType: 'Bearer',
            expiresIn: 900,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        };
    }
}
