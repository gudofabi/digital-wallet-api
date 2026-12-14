import { Request, Response, NextFunction } from 'express';

import { UserService } from './user.service.js';

import {
    userFilterSchema,
    userIdSchema,
    updateProfileSchema,
    updateStatusSchema,
} from './user.schema.js';

export class UserController {
    /**
     * Creates the HTTP user controller.
     * @param userService - Service for account reads and updates.
     */
    constructor(
        private readonly userService: UserService
    ) {}

    /**
     * Validates pagination and responds with a user list and metadata.
     * @param req - Admin request with optional page and limit query parameters.
     * @param res - Response used to send the paginated result.
     * @param next - Express callback receiving validation or service errors.
     */
    index = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const filters = userFilterSchema.parse(req.query);

            const result = await this.userService.findAll(filters);

            res.json(result);
        } catch (error) {
            next(error);
        }
    };

    /**
     * Returns a single user's public account fields to an administrator.
     * @param req - Request with the target user's UUID in params.id.
     * @param res - Response used to send the user in a data object.
     * @param next - Express callback receiving validation or lookup errors.
     */
    show = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const id = userIdSchema.parse(req.params.id);

            const user = await this.userService.findById(id);

            res.json({ data: user });
        } catch (error) {
            next(error);
        }
    };

    /**
     * Returns the current user's profile using their authenticated identity.
     * @param req - Authenticated request; no body or query input is required.
     * @param res - Response with the authenticated user in locals.user.
     * @param next - Express callback receiving lookup errors.
     */
    me = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = await this.userService.findById(
                res.locals.user.id
            );

            res.json({ data: user });
        } catch (error) {
            next(error);
        }
    };

    /**
     * Validates and updates only the authenticated user's display name.
     * @param req - Request with a JSON body containing only name.
     * @param res - Response with locals.user.id, used to send the updated profile.
     * @param next - Express callback receiving validation or update errors.
     */
    updateProfile = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const data = updateProfileSchema.parse(req.body);

            const user = await this.userService.updateProfile(
                res.locals.user.id,
                data
            );

            res.json({
                message: 'Profile updated',
                data: user,
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * Validates an administrator's request to change a customer account's status.
     * @param req - Request with a UUID in params.id and ACTIVE or INACTIVE in body.status.
     * @param res - Response used to send the updated account and success message.
     * @param next - Express callback receiving validation or update errors.
     */
    updateStatus = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const id = userIdSchema.parse(req.params.id);

            const data = updateStatusSchema.parse(req.body);

            const user = await this.userService.updateStatus(
                id,
                data
            );

            res.json({
                message: 'Account status updated',
                data: user,
            });
        } catch (error) {
            next(error);
        }
    };
}
