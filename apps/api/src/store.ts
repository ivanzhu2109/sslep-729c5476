import {
  seedAdminControls,
  seedBadges,
  seedFeedPosts,
  seedKudos,
  seedMentorRequests,
  seedNotifications,
  seedPaths,
  seedReflections,
  seedUsers
} from "../../../packages/shared/src/index.ts";
import type {
  AdminControls,
  BadgeDefinition,
  FeedPost,
  KudoEntry,
  LearningPath,
  MentorRequest,
  NotificationItem,
  ReflectionEntry,
  UserRecord
} from "../../../packages/shared/src/index.ts";

export interface SessionRecord {
  userId: string;
  expiresAt: number;
}

export interface DemoStore {
  users: UserRecord[];
  feedPosts: FeedPost[];
  learningPaths: LearningPath[];
  reflections: ReflectionEntry[];
  mentorRequests: MentorRequest[];
  notifications: NotificationItem[];
  kudos: KudoEntry[];
  badges: BadgeDefinition[];
  adminControls: AdminControls;
  sessions: Map<string, SessionRecord>;
  loginFailures: Map<string, { count: number; lockedUntil?: number }>;
  moduleProgress: Record<string, string[]>;
}

export function createStore(): DemoStore {
  return {
    users: structuredClone(seedUsers),
    feedPosts: structuredClone(seedFeedPosts),
    learningPaths: structuredClone(seedPaths),
    reflections: structuredClone(seedReflections),
    mentorRequests: structuredClone(seedMentorRequests),
    notifications: structuredClone(seedNotifications),
    kudos: structuredClone(seedKudos),
    badges: structuredClone(seedBadges),
    adminControls: structuredClone(seedAdminControls),
    sessions: new Map(),
    loginFailures: new Map(),
    moduleProgress: {}
  };
}

export function nowIso() {
  return new Date().toISOString();
}

export function userById(store: DemoStore, id: string) {
  return store.users.find((user) => user.id === id);
}

export function userByEmail(store: DemoStore, email: string) {
  return store.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}
