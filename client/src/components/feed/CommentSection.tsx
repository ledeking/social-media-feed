import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { formatDistanceToNow } from 'date-fns';
import { Send, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(500, 'Comment cannot exceed 500 characters'),
});

type CommentForm = z.infer<typeof commentSchema>;

export interface Comment {
  id: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  content: string;
  likes: number;
  isLiked: boolean;
  createdAt: string;
}

interface CommentSectionProps {
  postId: string;
  onCommentAdded?: () => void;
}

const CommentSection = ({ postId, onCommentAdded }: CommentSectionProps) => {
  const { user } = useAuthStore();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CommentForm>({
    resolver: zodResolver(commentSchema),
  });

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const response = await api.get(`/posts/${postId}/comments`);
      setComments(response.data.comments);
    } catch (error) {
      toast.error('Failed to load comments');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: CommentForm) => {
    setIsSubmitting(true);
    try {
      const response = await api.post(`/posts/${postId}/comments`, {
        content: data.content,
      });

      setComments([response.data.comment, ...comments]);
      reset();
      onCommentAdded?.();
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (commentId: string, currentIsLiked: boolean) => {
    // Optimistic update
    setComments((prev) =>
      prev.map((comment) =>
        comment.id === commentId
          ? {
              ...comment,
              isLiked: !currentIsLiked,
              likes: currentIsLiked ? comment.likes - 1 : comment.likes + 1,
            }
          : comment
      )
    );

    // Note: Backend doesn't have comment like endpoint in MVP, but structure is ready
    // For now, just show optimistic update
  };

  if (isLoading) {
    return <div className="text-center text-muted-foreground">Loading comments...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Comment Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2">
        <Avatar className="h-8 w-8">
          <AvatarImage src={user?.avatar} alt={user?.username} />
          <AvatarFallback>
            {user?.username?.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <Textarea
            placeholder="Write a comment..."
            className="min-h-[60px] resize-none"
            {...register('content')}
          />
          {errors.content && (
            <p className="mt-1 text-sm text-destructive">{errors.content.message}</p>
          )}
        </div>
        <Button type="submit" size="icon" disabled={isSubmitting}>
          <Send className="h-4 w-4" />
        </Button>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={comment.author.avatar} alt={comment.author.username} />
                <AvatarFallback>
                  {comment.author.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="rounded-lg bg-muted p-3">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-semibold text-sm">{comment.author.username}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm">{comment.content}</p>
                </div>
                <div className="mt-1 flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn('h-6 gap-1 text-xs', comment.isLiked && 'text-red-500')}
                    onClick={() => handleLike(comment.id, comment.isLiked)}
                  >
                    <Heart className={cn('h-3 w-3', comment.isLiked && 'fill-current')} />
                    {comment.likes}
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;
