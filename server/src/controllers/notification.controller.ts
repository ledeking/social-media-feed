import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import Notification from '../models/Notification.model';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const notifications = await Notification.find({
      recipient: req.user!._id,
    })
      .populate('sender', 'username avatar')
      .populate('post', 'content images')
      .populate('comment', 'content')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Notification.countDocuments({
      recipient: req.user!._id,
    });

    const unreadCount = await Notification.countDocuments({
      recipient: req.user!._id,
      read: false,
    });

    res.json({
      notifications: notifications.map((notif: any) => ({
        id: notif._id,
        type: notif.type,
        sender: {
          id: notif.sender._id,
          username: notif.sender.username,
          avatar: notif.sender.avatar,
        },
        post: notif.post
          ? {
              id: notif.post._id,
              content: notif.post.content,
              images: notif.post.images,
            }
          : null,
        comment: notif.comment
          ? {
              id: notif.comment._id,
              content: notif.comment.content,
            }
          : null,
        read: notif.read,
        createdAt: notif.createdAt,
      })),
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findOne({
      _id: id,
      recipient: req.user!._id,
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.read = true;
    await notification.save();

    res.json({ message: 'Notification marked as read' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user!._id,
        read: false,
      },
      {
        $set: { read: true },
      }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
