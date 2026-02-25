import express from 'express';
import {
  getUserProfile,
  updateProfile,
  followUser,
  searchUsers,
} from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.get('/search', protect, searchUsers);
router.get('/:username', protect, getUserProfile);
router.put('/profile', protect, updateProfile);
router.post('/:id/follow', protect, followUser);

export default router;
