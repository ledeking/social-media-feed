import { useEffect, useRef, useCallback } from 'react';
import { useFeedStore } from '@/store/feed.store';
import { Post } from '@/store/feed.store';
import CreatePost from '@/components/feed/CreatePost';
import PostCard from '@/components/feed/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/lib/api';
import { toast } from 'sonner';

const HomePage = () => {
  const { posts, hasMore, isLoading, setLoading, appendPosts, setHasMore, reset } = useFeedStore();
  const observerTarget = useRef<HTMLDivElement>(null);
  const pageRef = useRef(1);

  const fetchFeed = useCallback(async (page: number) => {
    try {
      setLoading(true);
      const response = await api.get(`/posts/feed?page=${page}&limit=10`);
      const newPosts: Post[] = response.data.posts;

      if (page === 1) {
        reset();
        appendPosts(newPosts);
      } else {
        appendPosts(newPosts);
      }

      setHasMore(response.data.pagination.page < response.data.pagination.pages);
      pageRef.current = page;
    } catch (error) {
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, [setLoading, appendPosts, setHasMore, reset]);

  useEffect(() => {
    fetchFeed(1);
  }, [fetchFeed]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          fetchFeed(pageRef.current + 1);
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading, fetchFeed]);

  return (
    <div className="space-y-6">
      <CreatePost />

      <div className="space-y-4">
        {posts.length === 0 && !isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No posts yet. Follow users to see their posts!</p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}

        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-lg border bg-card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full mb-3" />
                <Skeleton className="h-48 w-full" />
              </div>
            ))}
          </div>
        )}

        {hasMore && <div ref={observerTarget} className="h-10" />}
      </div>
    </div>
  );
};

export default HomePage;
