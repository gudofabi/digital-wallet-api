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

// Every user endpoint requires a valid token and a currently active account.
router.use(authMiddleware);

// Match /me before /:id so it is not treated as a user identifier.
// Both roles can view and update their own profile; identity comes from the token.
router.get('/me', controller.me);
router.patch('/me', controller.updateProfile);

// Only administrators can list accounts, inspect another user, or change customer status.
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
