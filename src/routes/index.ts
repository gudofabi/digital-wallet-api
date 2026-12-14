import { Router } from 'express';
import { prisma } from '../database/prisma.js';

import authRoutes from '../modules/auth/auth.routes.js';
import { authMiddleware } from '../shared/middleware/auth.middleware.js';
import userRoutes from '../modules/users/user.routes.js';

const router = Router();

/**
 * Reports that the HTTP application is responding.
 * @param req - Incoming health-check request; no input is required.
 * @param res - Response used to send the application's health status.
 */
router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
    });
});

/**
 * Checks database connectivity and returns 503 when the database is unavailable.
 * @param req - Incoming readiness-check request; no input is required.
 * @param res - Response used to send the database connectivity status.
 */
router.get('/ready', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.json({
            status: 'ok',
            database: 'connected',
        });
    } catch (error) {
        console.error(error);

        res.status(503).json({
            status: 'unavailable',
            database: 'disconnected',
        });
    }
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);

/**
 * Returns the authenticated user loaded by authMiddleware.
 * @param req - Request authenticated using its Authorization Bearer token.
 * @param res - Response containing the authenticated user in locals.user.
 */
router.get('/protected', authMiddleware, (req, res) => {
    res.json({
        message: 'Authenticated successfully',
        user: res.locals.user,
    });
});

export default router;
