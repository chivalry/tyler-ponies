import { Router } from 'express';
import {
  getAllPonies,
  getPonyById,
  createPony,
  updatePony,
  deletePony,
  getPonyFriends,
  addFriendship,
  removeFriendship,
  addPonyActivity,
  removePonyActivity
} from '../controllers/ponyController';

const router = Router();

// Pony CRUD
router.get('/', getAllPonies);
router.get('/:id', getPonyById);
router.post('/', createPony);
router.put('/:id', updatePony);
router.delete('/:id', deletePony);

// Friendships
router.get('/:id/friends', getPonyFriends);
router.post('/:id/friends/:friendId', addFriendship);
router.delete('/:id/friends/:friendId', removeFriendship);

// Pony Activities
router.post('/:id/activities/:activityId', addPonyActivity);
router.delete('/:id/activities/:activityId', removePonyActivity);

export default router;
