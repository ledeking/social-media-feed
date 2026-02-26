import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle, Share2, MoreVertical } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Post } from '@/store/feed.store';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import { toast } from 'sonner';
import { useFeedStore } from '@/store/feed.store';

interface PostCardProps {
  post: Post;
  onCommentClick?: () => void;
}

const PostCard = ({ post, onCommentClick }: PostCardProps) => {
  const { updatePost } = useFeedStore();

  const handleLike = async () => {
    const previousIsLiked = post.isLiked;
    const previousLikes = post.likes;

    // Optimistic update
    updatePost(post.id, {
      isLiked: !previousIsLiked,
      likes: previousIsLiked ? previousLikes - 1 : previousLikes + 1,
    });

    try {
      await api.post(`/posts/${post.id}/like`);
    } catch (error) {
      // Revert on error
      updatePost(post.id, {
        isLiked: previousIsLiked,
        likes: previousLikes,
      });
      toast.error('Failed to like post');
    }
  };

  const imageUrl = (url: string) => {
    if (url.startsWith('http')) return url;
    return `http://localhost:4000${url}`;
  };

  return (
    <article className="rounded-lg border bg-card p-4 shadow-sm">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <Link
          to={`/profile/${post.author.username}`}
          className="flex items-center gap-3 hover:opacity-80"
        >
          <Avatar>
            <AvatarImage src={post.author.avatar} alt={post.author.username} />
            <AvatarFallback>
              {post.author.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{post.author.username}</p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>
        </Link>
        <Button variant="ghost" size="icon">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="mb-3">
        <p className="whitespace-pre-wrap break-words">{post.content}</p>
      </div>

      {/* Images */}
      {post.images && post.images.length > 0 && (
        <div
          className={cn(
            'mb-3 grid gap-2 rounded-lg overflow-hidden',
            post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
          )}
        >
          {post.images.slice(0, 4).map((image, index) => (
            <img
              key={index}
              src={imageUrl(image)}
              alt={`Post image ${index + 1}`}
              className="h-auto w-full object-cover"
            />
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 border-t pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          className={cn('gap-2', post.isLiked && 'text-red-500')}
        >
          <Heart className={cn('h-5 w-5', post.isLiked && 'fill-current')} />
          <span>{post.likes}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onCommentClick}
          className="gap-2"
        >
          <MessageCircle className="h-5 w-5" />
          <span>{post.comments}</span>
        </Button>

        <Button variant="ghost" size="sm" className="gap-2">
          <Share2 className="h-5 w-5" />
        </Button>
      </div>
    </article>
  );
};

export default PostCard;
