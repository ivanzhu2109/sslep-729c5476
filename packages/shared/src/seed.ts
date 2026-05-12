import { hashSync } from "bcryptjs";
import type {
  AdminControls,
  BadgeDefinition,
  FeedPost,
  LearningPath,
  MentorRequest,
  NotificationItem,
  ReflectionEntry,
  UserRecord,
  KudoEntry
} from "./types.ts";

const passwordHash = hashSync("password123", 8);

const iso = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

export const seedUsers: UserRecord[] = [
  {
    id: "user-admin",
    name: "Asha Admin",
    email: "admin@skillforge.local",
    role: "admin",
    department: "People Ops",
    skillTags: ["governance", "analytics", "policy"],
    passwordHash,
    menteeCount: 0,
    activeLearningPaths: [],
    streakDays: 0,
    hoursLogged: 4,
    modulesCompleted: 0,
    badges: [],
    contentFilters: ["policy"],
    difficultyCap: "advanced"
  },
  {
    id: "user-mentor-1",
    name: "Mira Mentor",
    email: "mentor1@skillforge.local",
    role: "mentor",
    department: "Product Engineering",
    skillTags: ["fastify", "coaching", "architecture", "typescript"],
    passwordHash,
    menteeCount: 3,
    activeLearningPaths: ["path-backend"],
    streakDays: 21,
    hoursLogged: 61,
    modulesCompleted: 18,
    badges: ["badge-coach"],
    contentFilters: [],
    difficultyCap: "advanced"
  },
  {
    id: "user-mentor-2",
    name: "Nikhil Mentor",
    email: "mentor2@skillforge.local",
    role: "mentor",
    department: "Engineering",
    skillTags: ["postgres", "security", "data-modeling", "fastify"],
    passwordHash,
    menteeCount: 5,
    activeLearningPaths: [],
    streakDays: 9,
    hoursLogged: 42,
    modulesCompleted: 11,
    badges: ["badge-security"],
    contentFilters: ["security"],
    difficultyCap: "advanced"
  },
  {
    id: "user-learner",
    name: "Lina Learner",
    email: "learner@skillforge.local",
    role: "learner",
    department: "Engineering",
    skillTags: ["fastify", "sql", "testing", "feedback"],
    passwordHash,
    menteeCount: 0,
    activeLearningPaths: ["path-backend", "path-coaching"],
    streakDays: 12,
    hoursLogged: 18,
    modulesCompleted: 5,
    badges: ["badge-first-post"],
    contentFilters: [],
    difficultyCap: "intermediate"
  },
  {
    id: "user-lead",
    name: "Owen Lead",
    email: "lead@skillforge.local",
    role: "cohort-lead",
    department: "Engineering",
    skillTags: ["cohort", "facilitation", "curriculum"],
    passwordHash,
    menteeCount: 0,
    activeLearningPaths: ["path-coaching"],
    streakDays: 4,
    hoursLogged: 16,
    modulesCompleted: 6,
    badges: [],
    contentFilters: [],
    difficultyCap: "advanced"
  }
];

export const seedFeedPosts: FeedPost[] = [
  {
    id: "post-1",
    authorId: "user-mentor-1",
    body:
      "A practical way to keep a module reflection actionable is to ask for one concrete behavior change and one risk you noticed while learning.",
    skillTags: ["coaching", "reflection"],
    createdAt: iso(1),
    likes: 14,
    bookmarks: 6,
    comments: [
      {
        id: "comment-1",
        authorId: "user-learner",
        body: "The behavior-change framing works well with our sprint retro format.",
        likes: 2,
        createdAt: iso(1),
        replies: [
          {
            id: "comment-1-1",
            authorId: "user-lead",
            body: "It also makes peer feedback easier to compare across cohorts.",
            likes: 1,
            createdAt: iso(1),
            replies: []
          }
        ]
      }
    ]
  },
  {
    id: "post-2",
    authorId: "user-learner",
    body:
      "I mapped the fastify path to our release flow and found that small, frequent validations reduced the time to unblock peers during the pilot.",
    skillTags: ["fastify", "learning-paths"],
    createdAt: iso(2),
    likes: 8,
    bookmarks: 4,
    comments: []
  },
  {
    id: "post-3",
    authorId: "user-lead",
    body:
      "The cohort program works best when each module has one artifact, one discussion, and one short reflection that unlocks the next step.",
    skillTags: ["cohort", "program-design"],
    createdAt: iso(6),
    likes: 11,
    bookmarks: 2,
    comments: []
  }
];

export const seedPaths: LearningPath[] = [
  {
    id: "path-backend",
    title: "Backend Systems Path",
    topic: "fastify",
    difficulty: "intermediate",
    ownerId: "user-lead",
    modules: [
      {
        id: "module-1",
        title: "Service Boundaries",
        richText: "Use thin handlers, explicit contracts, and small owned surfaces to keep the service understandable.",
        attachments: [
          {
            id: "attach-1",
            fileName: "service-boundaries.pdf",
            mimeType: "application/pdf",
            sizeBytes: 2500000,
            sha256: "a0b1c2d3e4f567890123456789abcdef0123456789abcdef0123456789abcd"
          }
        ],
        prerequisiteModuleIds: [],
        reflectionMinimumChars: 100
      },
      {
        id: "module-2",
        title: "Data Access",
        richText: "Model unlocks, progress, and mentor matching around normalized records instead of duplicating state.",
        attachments: [],
        prerequisiteModuleIds: ["module-1"],
        reflectionMinimumChars: 100
      },
      {
        id: "module-3",
        title: "Operational Feedback",
        richText: "Add lightweight telemetry and notification loops that help the cohort lead steer the program.",
        attachments: [],
        prerequisiteModuleIds: ["module-2"],
        reflectionMinimumChars: 100
      }
    ]
  },
  {
    id: "path-coaching",
    title: "Peer Coaching Path",
    topic: "coaching",
    difficulty: "foundation",
    ownerId: "user-mentor-1",
    modules: [
      {
        id: "module-4",
        title: "Guidance Questions",
        richText: "Coaching starts with narrow prompts that surface the learner's decision points and context.",
        attachments: [],
        prerequisiteModuleIds: [],
        reflectionMinimumChars: 100
      },
      {
        id: "module-5",
        title: "Follow-through",
        richText: "The follow-through step captures what the learner will try next, who will review it, and when.",
        attachments: [],
        prerequisiteModuleIds: ["module-4"],
        reflectionMinimumChars: 100
      }
    ]
  }
];

export const seedMentorRequests: MentorRequest[] = [
  {
    id: "mentor-request-1",
    learnerId: "user-learner",
    skillTag: "fastify",
    department: "Engineering",
    status: "open",
    requestedAt: iso(0),
    expiresAt: iso(-3),
    candidateMentorIds: ["user-mentor-1", "user-mentor-2"]
  }
];

export const seedNotifications: NotificationItem[] = [
  {
    id: "notification-1",
    userId: "user-learner",
    category: "path",
    title: "Module 2 is ready",
    body: "Your reflection on module 1 unlocked the next backend step.",
    createdAt: iso(1),
    expiresAt: iso(-30),
    readAt: iso(0)
  },
  {
    id: "notification-2",
    userId: "user-learner",
    category: "mentor",
    title: "Mentor guidance pending",
    body: "A mentor match was scored for your fastify request.",
    createdAt: iso(0),
    expiresAt: iso(-30)
  }
];

export const seedReflections: ReflectionEntry[] = [];

export const seedKudos: KudoEntry[] = [
  {
    id: "kudo-1",
    giverId: "user-learner",
    recipientId: "user-mentor-1",
    note: "Great coaching prompt in the cohort channel.",
    createdAt: iso(0)
  }
];

export const seedBadges: BadgeDefinition[] = [
  {
    id: "badge-first-post",
    name: "First Post",
    criteria: "Publish at least one feed post.",
    color: "#6dd6ff"
  },
  {
    id: "badge-coach",
    name: "Coach",
    criteria: "Complete three 90-day mentorship cycles.",
    color: "#8ae16d"
  }
];

export const seedAdminControls: AdminControls = {
  topicFilters: ["policy"],
  difficultyCaps: {
    Engineering: "advanced",
    "People Ops": "advanced"
  }
};
