import { create } from 'zustand';

export interface Post {
  id: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  content: string;
  images: string[];
  likes: number;
  isLiked: boolean;
  comments: number;
  createdAt: string;
  updatedAt: string;
}

interface FeedState {
  posts: Post[];
  hasMore: boolean;
  isLoading: boolean;
  page: number;
  setPosts: (posts: Post[]) => void;
  addPost: (post: Post) => void;
  updatePost: (postId: string, updates: Partial<Post>) => void;
  removePost: (postId: string) => void;
  appendPosts: (newPosts: Post[]) => void;
  setHasMore: (hasMore: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  incrementPage: () => void;
  reset: () => void;
}

export const useFeedStore = create<FeedState>((set) => ({
  posts: [],
  hasMore: true,
  isLoading: false,
  page: 1,

  setPosts: (posts) => set({ posts }),
  
  addPost: (post) => set((state) => ({ posts: [post, ...state.posts] })),
  
  updatePost: (postId, updates) =>
    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === postId ? { ...post, ...updates } : post
      ),
    })),
  
  removePost: (postId) =>
    set((state) => ({
      posts: state.posts.filter((post) => post.id !== postId),
    })),
  
  appendPosts: (newPosts) =>
    set((state) => ({
      posts: [...state.posts, ...newPosts],
    })),
  
  setHasMore: (hasMore) => set({ hasMore }),
  
  setLoading: (isLoading) => set({ isLoading }),
  
  incrementPage: () => set((state) => ({ page: state.page + 1 })),
  
  reset: () =>
    set({
      posts: [],
      hasMore: true,
      isLoading: false,
      page: 1,
    }),
}));
