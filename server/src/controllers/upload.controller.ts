import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';

export const uploadImage = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    res.json({
      message: 'File uploaded successfully',
      url: fileUrl,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const uploadImages = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.files || (Array.isArray(req.files) && req.files.length === 0)) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const files = Array.isArray(req.files) ? req.files : [req.files];
    const urls = files.map((file) => `/uploads/${file.filename}`);

    res.json({
      message: 'Files uploaded successfully',
      urls,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
