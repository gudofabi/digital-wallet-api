import { Request, Response, NextFunction } from 'express';

import { AuthService } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.schema.js';

export class AuthController {
    /**
     * Creates the HTTP authentication controller.
     * @param authService - Service responsible for registration and login.
     */
    constructor(
        private readonly authService: AuthService
    ) {}

    /**
     * Validates registration input and responds with the created user (201).
     * @param req - Request with name, email, and password in its JSON body.
     * @param res - Response used to send the registration result.
     * @param next - Express callback receiving validation or registration errors.
     */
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

    /**
     * Validates login input and responds with an access token and user details (200).
     * @param req - Request with email and password in its JSON body.
     * @param res - Response used to send the login result.
     * @param next - Express callback receiving validation or authentication errors.
     */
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
