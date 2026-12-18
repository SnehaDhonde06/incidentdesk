import { Router } from 'express';
import { body } from 'express-validator';
import {
  getIncidents, getStats, getIncident,
  createIncident, updateIncident, deleteIncident,getAnalytics,
} from '../controllers/incidentController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

const incidentRules = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('service').trim().notEmpty().withMessage('Service name is required'),
  body('severity').isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid severity'),
  body('status').isIn(['open', 'investigating', 'resolved']).withMessage('Invalid status'),
  body('assignee').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid assignee'),
];

router.use(protect); // every route below needs a valid token

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);

router.get('/stats', getStats);
router.route('/')
  .get(getIncidents)
  .post(authorize('admin', 'engineer'), incidentRules, validate, createIncident);

router.route('/:id')
  .get(getIncident)
  .put(authorize('admin', 'engineer'), incidentRules, validate, updateIncident)
  .delete(authorize('admin'), deleteIncident);

export default router;