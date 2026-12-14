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
    constructor(
        private readonly userRepository: UserRepositoryContract
    ) {}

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