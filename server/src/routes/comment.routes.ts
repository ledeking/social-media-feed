import express from 'express';
import {
  getComments,
  createComment,
  deleteComment,
} from '../controllers/comment.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.get('/:id/comments', protect, getComments);
router.post('/:id/comments', protect, createComment);
router.delete('/comments/:commentId', protect, deleteComment);

export default router;
