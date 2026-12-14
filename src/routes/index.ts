import { Router } from 'express';
import { prisma } from '../database/prisma.js';

import authRoutes from '../modules/auth/auth.routes.js';
import { authMiddleware } from '../shared/middleware/auth.middleware.js';

const router = Router();

router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
    });
});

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

router.get('/protected', authMiddleware, (req, res) => {
    res.json({
        message: 'Authenticated successfully',
        user: res.locals.user,
    });
});

export default router;