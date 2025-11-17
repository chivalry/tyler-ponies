import { Router } from 'express';
import ponyRoutes from './ponyRoutes';
import activityRoutes from './activityRoutes';
import sharedActivityRoutes from './sharedActivityRoutes';
import uploadRoutes from './uploadRoutes';

const router = Router();

// Mount route modules
router.use('/ponies', ponyRoutes);
router.use('/activities', activityRoutes);
router.use('/shared-activities', sharedActivityRoutes);
router.use('/upload', uploadRoutes);

export default router;
