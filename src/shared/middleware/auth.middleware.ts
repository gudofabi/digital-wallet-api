import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { env } from '../../config/env.js';
import { prisma } from '../../database/prisma.js';
import { AppException } from '../exceptions/app.exception.js';

export async function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
        return next(
            new AppException(401, 'Unauthenticated')
        );
    }

    const token = authorization.slice(7);

    let userId: string;

    try {
        const payload = jwt.verify(token, env.jwt.secret, {
            algorithms: ['HS256'],
        });

        if (
            typeof payload === 'string' ||
            typeof payload.sub !== 'string'
        ) {
            throw new Error('Invalid token');
        }

        userId = payload.sub;
    } catch {
        return next(
            new AppException(401, 'Invalid or expired token')
        );
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                role: true,
                status: true,
            },
        });

        if (!user || user.status !== 'ACTIVE') {
            return next(
                new AppException(401, 'Unauthenticated')
            );
        }

        res.locals.user = user;

        next();
    } catch (error) {
        next(error);
    }
}