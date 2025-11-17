import { Router } from 'express';
import {
  getAllSharedActivities,
  createSharedActivity,
  updateSharedActivity,
  deleteSharedActivity
} from '../controllers/sharedActivityController';

const router = Router();

// Shared Activities CRUD
router.get('/', getAllSharedActivities);
router.post('/', createSharedActivity);
router.put('/:id', updateSharedActivity);
router.delete('/:id', deleteSharedActivity);

export default router;
