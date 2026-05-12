import type { DemoStore } from "../store.ts";
import { listFeed, trendingTopics } from "./feed.ts";
import { unreadCount } from "./notifications.ts";
import type { AnalyticsSnapshot, BootstrapPayload, UserProfile } from "../../../packages/shared/src/index.ts";
import { buildDashboard } from "./learning.ts";
import { rankMentors } from "./mentors.ts";
import { listLearningPaths } from "./learning.ts";
import { listNotifications } from "./notifications.ts";
import { listKudos } from "./kudos.ts";
import { userById } from "../store.ts";

export function buildAnalytics(store: DemoStore): AnalyticsSnapshot {
  const learners = store.users.filter((user) => user.role === "learner");
  const completedModules = learners.reduce((sum, user) => sum + user.modulesCompleted, 0);
  const availableModules = store.learningPaths.reduce((sum, path) => sum + path.modules.length, 0);
  const mentorRequests = store.mentorRequests;
  const successfulMentorMatches = mentorRequests.filter((request) => request.status === "accepted").length;

  const gapCounts = new Map<string, number>();
  for (const learner of learners) {
    for (const tag of learner.skillTags.slice(0, 2)) {
      gapCounts.set(tag, (gapCounts.get(tag) ?? 0) + 1);
    }
  }

  const leaderboard = store.users
    .map((user) => ({
      userId: user.id,
      points:
        user.badges.length * 5 +
        listKudos(store, user.id).length * 2 +
        user.modulesCompleted
    }))
    .sort((left, right) => right.points - left.points);

  return {
    activeLearners: learners.length,
    completionRate: availableModules === 0 ? 0 : Number((completedModules / availableModules).toFixed(2)),
    mentorSuccessRate: mentorRequests.length === 0 ? 0 : Number((successfulMentorMatches / mentorRequests.length).toFixed(2)),
    topSkillGaps: [...gapCounts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 5)
      .map(([tag]) => tag),
    leaderboard
  };
}

export function exportAnalyticsCsv(snapshot: AnalyticsSnapshot) {
  const rows = [
    ["metric", "value"],
    ["activeLearners", String(snapshot.activeLearners)],
    ["completionRate", String(snapshot.completionRate)],
    ["mentorSuccessRate", String(snapshot.mentorSuccessRate)],
    ["topSkillGaps", snapshot.topSkillGaps.join("|")]
  ];
  return rows.map((row) => row.join(",")).join("\n");
}

export function buildRecommendations(store: DemoStore, userId: string) {
  const user = userById(store, userId);
  if (!user) {
    return [];
  }

  return [
    {
      title: "Next module unlock",
      reason: "A short reflection will unlock the next sequential module in your active path."
    },
    {
      title: "Peer match",
      reason: `You already share ${Math.min(2, user.skillTags.length)} tags with the strongest mentor candidates.`
    },
    {
      title: "Feed focus",
      reason: `Topics around ${trendingTopics(store)[0] ?? "coaching"} are getting the most engagement this week.`
    }
  ];
}

export function buildBootstrap(store: DemoStore, user: UserProfile): BootstrapPayload {
  const userRecord = userById(store, user.id);
  if (!userRecord) {
    throw new Error("User not found");
  }

  const feed = listFeed(store, user.id);
  const mentorMatches = rankMentors(store, user.id, user.skillTags[0]);
  return {
    me: user,
    dashboard: buildDashboard(store, userRecord),
    feed,
    paths: listLearningPaths(store, user.id),
    mentorMatches: {
      requests: store.mentorRequests.filter((item) => item.learnerId === user.id),
      rankedMentors: mentorMatches.slice(0, 3).map((match) => match.mentor)
    },
    notifications: {
      items: listNotifications(store, user.id),
      unreadCount: unreadCount(store, user.id)
    },
    analytics: buildAnalytics(store),
    badges: store.badges,
    recommendations: buildRecommendations(store, user.id),
    adminControls: store.adminControls
  };
}
