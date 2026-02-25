import express from 'express';
import {
  getFeed,
  getExplorePosts,
  getUserPosts,
  getPostById,
  createPost,
  deletePost,
  likePost,
} from '../controllers/post.controller';
import { protect } from '../middleware/auth.middleware';
import { createPostLimiter, likeLimiter } from '../middleware/rateLimiter.middleware';

const router = express.Router();

router.get('/feed', protect, getFeed);
router.get('/explore', protect, getExplorePosts);
router.get('/user/:username', protect, getUserPosts);
router.get('/:id', protect, getPostById);
router.post('/', protect, createPostLimiter, createPost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, likeLimiter, likePost);

export default router;
