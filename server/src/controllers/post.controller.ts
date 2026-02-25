import { Response } from 'express';
import { z } from 'zod';
import Post from '../models/Post.model';
import User from '../models/User.model';
import { AuthRequest } from '../middleware/auth.middleware';
import Notification from '../models/Notification.model';

const createPostSchema = z.object({
  content: z.string().min(1).max(500),
  images: z.array(z.string().url()).max(4).optional(),
});

export const getFeed = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user!._id);
    const followingIds = currentUser!.following.map((id) => id.toString());
    followingIds.push(req.user!._id.toString()); // Include own posts

    const posts = await Post.find({
      author: { $in: followingIds },
    })
      .populate('author', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Post.countDocuments({
      author: { $in: followingIds },
    });

    res.json({
      posts: posts.map((post: any) => ({
        id: post._id,
        author: {
          id: post.author._id,
          username: post.author.username,
          avatar: post.author.avatar,
        },
        content: post.content,
        images: post.images,
        likes: post.likes.length,
        isLiked: post.likes.some(
          (like: any) => like._id.toString() === req.user!._id.toString()
        ),
        comments: post.comments.length,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      })),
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

export const getExplorePosts = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user!._id);
    const followingIds = currentUser!.following.map((id) => id.toString());
    followingIds.push(req.user!._id.toString());

    // Get posts from users not in following list
    const posts = await Post.find({
      author: { $nin: followingIds },
    })
      .populate('author', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Post.countDocuments({
      author: { $nin: followingIds },
    });

    res.json({
      posts: posts.map((post: any) => ({
        id: post._id,
        author: {
          id: post.author._id,
          username: post.author.username,
          avatar: post.author.avatar,
        },
        content: post.content,
        images: post.images,
        likes: post.likes.length,
        isLiked: post.likes.some(
          (like: any) => like._id.toString() === req.user!._id.toString()
        ),
        comments: post.comments.length,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      })),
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

export const getUserPosts = async (req: AuthRequest, res: Response) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const posts = await Post.find({ author: user._id })
      .populate('author', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Post.countDocuments({ author: user._id });

    res.json({
      posts: posts.map((post: any) => ({
        id: post._id,
        author: {
          id: post.author._id,
          username: post.author.username,
          avatar: post.author.avatar,
        },
        content: post.content,
        images: post.images,
        likes: post.likes.length,
        isLiked: post.likes.some(
          (like: any) => like._id.toString() === req.user!._id.toString()
        ),
        comments: post.comments.length,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      })),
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

export const getPostById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id)
      .populate('author', 'username avatar')
      .populate('likes', 'username avatar')
      .lean();

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({
      post: {
        id: post._id,
        author: {
          id: post.author._id,
          username: post.author.username,
          avatar: post.author.avatar,
        },
        content: post.content,
        images: post.images,
        likes: post.likes.length,
        isLiked: post.likes.some(
          (like: any) => like._id.toString() === req.user!._id.toString()
        ),
        comments: post.comments.length,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const createPost = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = createPostSchema.parse(req.body);
    const { content, images = [] } = validatedData;

    const post = await Post.create({
      author: req.user!._id,
      content,
      images,
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username avatar')
      .lean();

    res.status(201).json({
      message: 'Post created successfully',
      post: {
        id: populatedPost!._id,
        author: {
          id: populatedPost!.author._id,
          username: populatedPost!.author.username,
          avatar: populatedPost!.author.avatar,
        },
        content: populatedPost!.content,
        images: populatedPost!.images,
        likes: 0,
        isLiked: false,
        comments: 0,
        createdAt: populatedPost!.createdAt,
        updatedAt: populatedPost!.updatedAt,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user!._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(id);

    res.json({ message: 'Post deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const likePost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!._id;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const isLiked = post.likes.some((likeId) => likeId.toString() === userId.toString());

    if (isLiked) {
      // Unlike
      post.likes = post.likes.filter((likeId) => likeId.toString() !== userId.toString());
      await post.save();

      res.json({ message: 'Post unliked', isLiked: false, likes: post.likes.length });
    } else {
      // Like
      post.likes.push(userId);
      await post.save();

      // Create notification (only if not own post)
      if (post.author.toString() !== userId.toString()) {
        await Notification.create({
          recipient: post.author,
          sender: userId,
          type: 'like',
          post: post._id,
        });
      }

      res.json({ message: 'Post liked', isLiked: true, likes: post.likes.length });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
