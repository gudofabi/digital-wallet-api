import { Request, Response, NextFunction } from 'express';
import { AppException } from '../exceptions/app.exception.js';

type Role = 'ADMIN' | 'CUSTOMER';

/**
 * Builds middleware that restricts access to the supplied account roles.
 * @param roles - Allowed roles (ADMIN and/or CUSTOMER); no roles denies all users.
 * @returns Express middleware to run after authMiddleware.
 */
export function authorize(...roles: Role[]) {
    /**
     * Checks the authenticated user's current database role.
     * @param req - Current Express request; unused by this check.
     * @param res - Response containing the authenticated user in locals.user.
     * @param next - Continues access or forwards 401 (no user) or 403 (role denied).
     */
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
