import { Response } from 'express';
import { z } from 'zod';
import Comment from '../models/Comment.model';
import Post from '../models/Post.model';
import { AuthRequest } from '../middleware/auth.middleware';
import Notification from '../models/Notification.model';

const createCommentSchema = z.object({
  content: z.string().min(1).max(500),
  parentComment: z.string().optional(),
});

export const getComments = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params; // post id
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({
      post: id,
      parentComment: null, // Only top-level comments
    })
      .populate('author', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Comment.countDocuments({ post: id, parentComment: null });

    res.json({
      comments: comments.map((comment: any) => ({
        id: comment._id,
        author: {
          id: comment.author._id,
          username: comment.author.username,
          avatar: comment.author.avatar,
        },
        content: comment.content,
        likes: comment.likes.length,
        isLiked: comment.likes.some(
          (like: any) => like._id.toString() === req.user!._id.toString()
        ),
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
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

export const createComment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params; // post id
    const validatedData = createCommentSchema.parse(req.body);
    const { content, parentComment } = validatedData;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = await Comment.create({
      post: id,
      author: req.user!._id,
      content,
      parentComment: parentComment || null,
    });

    // Add comment to post
    post.comments.push(comment._id);
    await post.save();

    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'username avatar')
      .lean();

    // Create notification (only if not own post)
    if (post.author.toString() !== req.user!._id.toString()) {
      await Notification.create({
        recipient: post.author,
        sender: req.user!._id,
        type: 'comment',
        post: post._id,
        comment: comment._id,
      });
    }

    res.status(201).json({
      message: 'Comment created successfully',
      comment: {
        id: populatedComment!._id,
        author: {
          id: populatedComment!.author._id,
          username: populatedComment!.author.username,
          avatar: populatedComment!.author.avatar,
        },
        content: populatedComment!.content,
        likes: 0,
        isLiked: false,
        createdAt: populatedComment!.createdAt,
        updatedAt: populatedComment!.updatedAt,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user is the author
    if (comment.author.toString() !== req.user!._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Remove comment from post
    await Post.findByIdAndUpdate(comment.post, {
      $pull: { comments: commentId },
    });

    await Comment.findByIdAndDelete(commentId);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
