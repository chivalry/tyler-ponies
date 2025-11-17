import { Router } from 'express';
import ponyRoutes from './ponyRoutes';
import activityRoutes from './activityRoutes';
import sharedActivityRoutes from './sharedActivityRoutes';

const router = Router();

// Mount route modules
router.use('/ponies', ponyRoutes);
router.use('/activities', activityRoutes);
router.use('/shared-activities', sharedActivityRoutes);

export default router;
