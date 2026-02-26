import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserPlus, UserMinus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Post } from '@/store/feed.store';
import PostCard from '@/components/feed/PostCard';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

interface UserProfile {
  id: string;
  username: string;
  avatar?: string;
  bio?: string;
  coverPhoto?: string;
  followers: number;
  following: number;
  isFollowing: boolean;
  createdAt: string;
}

const UserProfilePage = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (username) {
      fetchProfile();
      fetchUserPosts();
    }
  }, [username]);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/users/${username}`);
      setProfile(response.data.user);
      setIsFollowing(response.data.user.isFollowing);
    } catch (error) {
      toast.error('Failed to load profile');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await api.get(`/posts/user/${username}`);
      setPosts(response.data.posts);
    } catch (error) {
      toast.error('Failed to load posts');
    }
  };

  const handleFollow = async () => {
    if (!profile) return;

    const previousIsFollowing = isFollowing;
    setIsFollowing(!previousIsFollowing);

    try {
      await api.post(`/users/${profile.id}/follow`);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              followers: previousIsFollowing
                ? prev.followers - 1
                : prev.followers + 1,
            }
          : null
      );
      toast.success(previousIsFollowing ? 'Unfollowed' : 'Followed');
    } catch (error) {
      setIsFollowing(previousIsFollowing);
      toast.error('Failed to update follow status');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!profile) {
    return <div>User not found</div>;
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.avatar} alt={profile.username} />
              <AvatarFallback className="text-2xl">
                {profile.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold">{profile.username}</h1>
                  {profile.bio && <p className="mt-2">{profile.bio}</p>}
                  <div className="mt-4 flex gap-4">
                    <div>
                      <span className="font-semibold">{profile.followers}</span>
                      <span className="text-muted-foreground ml-1">followers</span>
                    </div>
                    <div>
                      <span className="font-semibold">{profile.following}</span>
                      <span className="text-muted-foreground ml-1">following</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant={isFollowing ? 'outline' : 'default'}
                  onClick={handleFollow}
                >
                  {isFollowing ? (
                    <>
                      <UserMinus className="mr-2 h-4 w-4" />
                      Unfollow
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Follow
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Posts */}
      <div>
        <h2 className="text-xl font-bold mb-4">Posts</h2>
        {posts.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No posts yet</p>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage;
