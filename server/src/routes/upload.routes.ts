import express from 'express';
import { uploadImage, uploadImages } from '../controllers/upload.controller';
import { protect } from '../middleware/auth.middleware';
import { uploadSingle, uploadMultiple } from '../utils/upload.utils';

const router = express.Router();

router.post('/image', protect, uploadSingle, uploadImage);
router.post('/images', protect, uploadMultiple, uploadImages);

export default router;
