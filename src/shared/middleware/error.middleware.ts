import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppException } from '../exceptions/app.exception.js';
import { Prisma } from '../../generated/prisma/client.js';

export function errorMiddleware(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof AppException) {
        res.status(error.statusCode).json({
            message: error.message,
        });

        return;
    }

    if (error instanceof ZodError) {
        res.status(422).json({
            message: 'Validation failed',
            errors: error.issues,
        });

        return;
    }

    if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
    ) {
        res.status(409).json({
            message: 'Record already exists',
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        message: 'Internal server error',
    });
}