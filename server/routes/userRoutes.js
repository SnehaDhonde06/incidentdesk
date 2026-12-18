import { Router } from 'express';
import { body } from 'express-validator';
import { getUsers, updateUserRole } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', authorize('admin', 'engineer'), getUsers);
router.patch(
  '/:id/role',
  authorize('admin'),
  body('role').isIn(['admin', 'engineer', 'viewer']).withMessage('Invalid role'),
  validate,
  updateUserRole
);

export default router;