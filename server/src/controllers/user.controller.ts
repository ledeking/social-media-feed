import { Response } from 'express';
import { z } from 'zod';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import Notification from '../models/Notification.model';

const updateProfileSchema = z.object({
  bio: z.string().max(160).optional(),
  avatar: z.string().url().optional(),
  coverPhoto: z.string().url().optional(),
});

export const getUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username })
      .select('-password -email')
      .populate('followers', 'username avatar')
      .populate('following', 'username avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if current user is following this user
    const isFollowing = req.user
      ? user.followers.some((follower: any) => follower._id.toString() === req.user!._id.toString())
      : false;

    res.json({
      user: {
        id: user._id,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        coverPhoto: user.coverPhoto,
        followers: user.followers.length,
        following: user.following.length,
        isFollowing,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = updateProfileSchema.parse(req.body);
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      { $set: validatedData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        coverPhoto: user.coverPhoto,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const followUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user!._id;

    if (id === currentUserId.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const userToFollow = await User.findById(id);
    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentUser = await User.findById(currentUserId);

    // Check if already following
    const isFollowing = currentUser!.following.some(
      (followId) => followId.toString() === id
    );

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(currentUserId, {
        $pull: { following: id },
      });
      await User.findByIdAndUpdate(id, {
        $pull: { followers: currentUserId },
      });

      res.json({ message: 'Unfollowed successfully', isFollowing: false });
    } else {
      // Follow
      await User.findByIdAndUpdate(currentUserId, {
        $addToSet: { following: id },
      });
      await User.findByIdAndUpdate(id, {
        $addToSet: { followers: currentUserId },
      });

      // Create notification
      await Notification.create({
        recipient: id,
        sender: currentUserId,
        type: 'follow',
      });

      res.json({ message: 'Followed successfully', isFollowing: true });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const searchUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { q } = req.query;
    const searchQuery = q as string;

    if (!searchQuery || searchQuery.trim().length === 0) {
      return res.json({ users: [] });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: searchQuery, $options: 'i' } },
        { email: { $regex: searchQuery, $options: 'i' } },
      ],
    })
      .select('username avatar bio followers following')
      .limit(20);

    res.json({
      users: users.map((user) => ({
        id: user._id,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        followers: user.followers.length,
        following: user.following.length,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
