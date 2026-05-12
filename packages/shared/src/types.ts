export type Role = "admin" | "mentor" | "learner" | "cohort-lead";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  skillTags: string[];
}

export interface UserRecord extends UserProfile {
  passwordHash: string;
  menteeCount: number;
  activeLearningPaths: string[];
  streakDays: number;
  hoursLogged: number;
  modulesCompleted: number;
  badges: string[];
  contentFilters: string[];
  difficultyCap: "foundation" | "intermediate" | "advanced";
}

export interface FeedComment {
  id: string;
  authorId: string;
  body: string;
  likes: number;
  replies: FeedComment[];
  createdAt: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  body: string;
  skillTags: string[];
  createdAt: string;
  likes: number;
  bookmarks: number;
  comments: FeedComment[];
}

export interface ModuleAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
}

export interface LearningModule {
  id: string;
  title: string;
  richText: string;
  attachments: ModuleAttachment[];
  prerequisiteModuleIds: string[];
  reflectionMinimumChars: number;
}

export interface LearningPath {
  id: string;
  title: string;
  topic: string;
  difficulty: "foundation" | "intermediate" | "advanced";
  ownerId: string;
  modules: LearningModule[];
}

export interface ReflectionEntry {
  id: string;
  learnerId: string;
  pathId: string;
  moduleId: string;
  body: string;
  createdAt: string;
}

export interface MentorRequest {
  id: string;
  learnerId: string;
  skillTag: string;
  department: string;
  status: "open" | "accepted" | "expired";
  requestedAt: string;
  expiresAt: string;
  candidateMentorIds: string[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  category: "path" | "mentor" | "feed" | "analytics" | "badge";
  title: string;
  body: string;
  createdAt: string;
  readAt?: string;
  expiresAt: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  criteria: string;
  color: string;
}

export interface KudoEntry {
  id: string;
  giverId: string;
  recipientId: string;
  note: string;
  createdAt: string;
}

export interface AdminControls {
  topicFilters: string[];
  difficultyCaps: Record<string, "foundation" | "intermediate" | "advanced">;
}

export interface DashboardSnapshot {
  role: Role;
  activePaths: string[];
  streakDays: number;
  hoursLogged: number;
  modulesCompleted: number;
  badgesEarned: string[];
  weakSpots: string[];
}

export interface AnalyticsSnapshot {
  activeLearners: number;
  completionRate: number;
  mentorSuccessRate: number;
  topSkillGaps: string[];
  leaderboard: Array<{ userId: string; points: number }>;
}

export interface BootstrapPayload {
  me: UserProfile;
  dashboard: DashboardSnapshot;
  feed: {
    posts: FeedPost[];
    trendingTopics: string[];
    followedTags: string[];
  };
  paths: LearningPath[];
  mentorMatches: {
    requests: MentorRequest[];
    rankedMentors: UserProfile[];
  };
  notifications: {
    items: NotificationItem[];
    unreadCount: number;
  };
  analytics: AnalyticsSnapshot;
  badges: BadgeDefinition[];
  recommendations: Array<{ title: string; reason: string }>;
  adminControls: AdminControls;
}
