import { Request, Response, NextFunction } from 'express';

import { AuthService } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.schema.js';

export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) {}

    register = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const data = registerSchema.parse(req.body);

            const user = await this.authService.register(data);

            res.status(201).json({
                message: 'Registration successful',
                data: user,
            });
        } catch (error) {
            next(error);
        }
    };

    login = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const data = loginSchema.parse(req.body);

            const result = await this.authService.login(data);

            res.status(200).json({
                message: 'Login successful',
                data: result,
            });
        } catch (error) {
            next(error);
        }
    };
}