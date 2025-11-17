import { Router } from 'express';
import {
  getAllActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  getActivityPonies
} from '../controllers/activityController';

const router = Router();

// Activity CRUD
router.get('/', getAllActivities);
router.get('/:id', getActivityById);
router.post('/', createActivity);
router.put('/:id', updateActivity);
router.delete('/:id', deleteActivity);

// Get ponies who do this activity
router.get('/:id/ponies', getActivityPonies);

export default router;
