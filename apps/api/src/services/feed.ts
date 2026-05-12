import type { DemoStore } from "../store.ts";
import { nowIso, userById } from "../store.ts";
import type { FeedComment, FeedPost } from "../../../packages/shared/src/index.ts";

function depthOf(comment: FeedComment): number {
  return comment.replies.length ? 1 + Math.max(...comment.replies.map(depthOf)) : 1;
}

function attachComment(
  comments: FeedComment[],
  parentId: string | undefined,
  comment: FeedComment,
  depth = 1
): boolean {
  if (!parentId) {
    comments.push(comment);
    return true;
  }

  for (const existing of comments) {
    if (existing.id === parentId) {
      if (depth >= 3) {
        existing.replies.push(comment);
        return true;
      }
      existing.replies.push(comment);
      return true;
    }

    if (attachComment(existing.replies, parentId, comment, depth + 1)) {
      return true;
    }
  }

  return false;
}

export function listFeed(store: DemoStore, viewerId?: string) {
  const viewer = viewerId ? userById(store, viewerId) : undefined;
  const followedTags = viewer?.skillTags?.slice(0, 3) ?? [];
  return {
    posts: [...store.feedPosts].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    trendingTopics: trendingTopics(store),
    followedTags
  };
}

export function createPost(store: DemoStore, authorId: string, body: string, skillTags: string[]) {
  if (body.length > 2000) {
    throw new Error("Feed post exceeds 2000 characters");
  }

  const post: FeedPost = {
    id: `post-${crypto.randomUUID()}`,
    authorId,
    body,
    skillTags,
    createdAt: nowIso(),
    likes: 0,
    bookmarks: 0,
    comments: []
  };

  store.feedPosts.unshift(post);
  return post;
}

export function likePost(store: DemoStore, postId: string) {
  const post = store.feedPosts.find((item) => item.id === postId);
  if (!post) {
    throw new Error("Post not found");
  }
  post.likes += 1;
  return post;
}

export function bookmarkPost(store: DemoStore, postId: string) {
  const post = store.feedPosts.find((item) => item.id === postId);
  if (!post) {
    throw new Error("Post not found");
  }
  post.bookmarks += 1;
  return post;
}

export function addComment(
  store: DemoStore,
  postId: string,
  authorId: string,
  body: string,
  parentCommentId?: string
) {
  const post = store.feedPosts.find((item) => item.id === postId);
  if (!post) {
    throw new Error("Post not found");
  }

  const comment: FeedComment = {
    id: `comment-${crypto.randomUUID()}`,
    authorId,
    body,
    likes: 0,
    replies: [],
    createdAt: nowIso()
  };

  if (!attachComment(post.comments, parentCommentId, comment)) {
    throw new Error("Parent comment not found");
  }

  return comment;
}

export function trendingTopics(store: DemoStore) {
  const horizon = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const counts = new Map<string, number>();

  for (const post of store.feedPosts) {
    if (Date.parse(post.createdAt) < horizon) {
      continue;
    }
    for (const tag of post.skillTags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1 + post.likes + post.bookmarks);
    }
  }

  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 5)
    .map(([topic]) => topic);
}
