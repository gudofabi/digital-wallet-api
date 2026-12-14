import { Request, Response, NextFunction } from 'express';
import { AppException } from '../exceptions/app.exception.js';

type Role = 'ADMIN' | 'CUSTOMER';

export function authorize(...roles: Role[]) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        const user = res.locals.user;

        if (!user) {
            return next(
                new AppException(401, 'Unauthenticated')
            );
        }

        if (!roles.includes(user.role)) {
            return next(
                new AppException(403, 'Forbidden')
            );
        }

        next();
    };
}