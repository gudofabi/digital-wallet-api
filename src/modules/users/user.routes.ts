import { Router } from 'express';

import { UserRepository } from './user.repository.js';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';

import { authMiddleware } from
    '../../shared/middleware/auth.middleware.js';

import { authorize } from
    '../../shared/middleware/authorize.middleware.js';

const router = Router();

const repository = new UserRepository();
const service = new UserService(repository);
const controller = new UserController(service);

router.use(authMiddleware);

// Personal profile
router.get('/me', controller.me);
router.patch('/me', controller.updateProfile);

// Administrative endpoints
router.get(
    '/',
    authorize('ADMIN'),
    controller.index
);

router.get(
    '/:id',
    authorize('ADMIN'),
    controller.show
);

router.patch(
    '/:id/status',
    authorize('ADMIN'),
    controller.updateStatus
);

export default router;