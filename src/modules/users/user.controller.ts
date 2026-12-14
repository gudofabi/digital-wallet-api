import { Request, Response, NextFunction } from 'express';

import { UserService } from './user.service.js';

import {
    userFilterSchema,
    userIdSchema,
    updateProfileSchema,
    updateStatusSchema,
} from './user.schema.js';

export class UserController {
    constructor(
        private readonly userService: UserService
    ) {}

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