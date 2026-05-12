import type { DemoStore } from "../store.ts";
import { nowIso, userById } from "../store.ts";
import type { MentorRequest, UserProfile } from "../../../packages/shared/src/index.ts";

export function rankMentors(store: DemoStore, learnerId: string, skillTag?: string) {
  const learner = userById(store, learnerId);
  if (!learner) {
    return [];
  }

  return store.users
    .filter((candidate) => candidate.role === "mentor")
    .map((candidate) => {
      const overlap = candidate.skillTags.filter((tag) => learner.skillTags.includes(tag)).length;
      const sameDepartment = candidate.department === learner.department ? 2 : 0;
      const loadPenalty = candidate.menteeCount * 1.5;
      const skillBonus = skillTag && candidate.skillTags.includes(skillTag) ? 4 : 0;
      return {
        mentor: {
          id: candidate.id,
          name: candidate.name,
          email: candidate.email,
          role: candidate.role,
          department: candidate.department,
          skillTags: [...candidate.skillTags]
        } satisfies UserProfile,
        score: overlap * 10 + sameDepartment + skillBonus - loadPenalty
      };
    })
    .sort((left, right) => right.score - left.score);
}

export function requestMentor(store: DemoStore, learnerId: string, skillTag: string) {
  const learner = userById(store, learnerId);
  if (!learner) {
    throw new Error("Learner not found");
  }

  const ranked = rankMentors(store, learnerId, skillTag);
  const request: MentorRequest = {
    id: `mentor-request-${crypto.randomUUID()}`,
    learnerId,
    skillTag,
    department: learner.department,
    status: "open",
    requestedAt: nowIso(),
    expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
    candidateMentorIds: ranked.slice(0, 5).map((item) => item.mentor.id)
  };

  store.mentorRequests.unshift(request);
  return request;
}
