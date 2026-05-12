import type { DemoStore } from "../store.ts";
import { nowIso, userById } from "../store.ts";
import type { DashboardSnapshot, LearningModule, LearningPath, ReflectionEntry, UserRecord } from "../../../packages/shared/src/index.ts";

function progressKey(userId: string, pathId: string) {
  return `${userId}:${pathId}`;
}

function completedModules(store: DemoStore, userId: string, pathId: string) {
  return store.moduleProgress[progressKey(userId, pathId)] ?? [];
}

function isUnlocked(path: LearningPath, module: LearningModule, done: string[]) {
  return module.prerequisiteModuleIds.every((prerequisite) => done.includes(prerequisite));
}

export function listLearningPaths(store: DemoStore, userId?: string) {
  return store.learningPaths.map((path) => ({
    ...path,
    modules: path.modules.map((module) => ({
      ...module,
      unlocked: userId ? isUnlocked(path, module, completedModules(store, userId, path.id)) : false
    }))
  }));
}

export function submitReflection(
  store: DemoStore,
  learnerId: string,
  pathId: string,
  moduleId: string,
  body: string
) {
  if (body.trim().length < 100) {
    throw new Error("Reflection must be at least 100 characters");
  }

  const path = store.learningPaths.find((item) => item.id === pathId);
  if (!path) {
    throw new Error("Path not found");
  }
  const module = path.modules.find((item) => item.id === moduleId);
  if (!module) {
    throw new Error("Module not found");
  }

  const key = progressKey(learnerId, pathId);
  const done = new Set(store.moduleProgress[key] ?? []);
  done.add(moduleId);
  store.moduleProgress[key] = [...done];

  const reflection: ReflectionEntry = {
    id: `reflection-${crypto.randomUUID()}`,
    learnerId,
    pathId,
    moduleId,
    body,
    createdAt: nowIso()
  };

  store.reflections.push(reflection);

  const learner = userById(store, learnerId);
  if (learner) {
    learner.modulesCompleted += 1;
  }

  return {
    reflection,
    unlockedNext: path.modules.find((item) => !store.moduleProgress[key]?.includes(item.id) && isUnlocked(path, item, store.moduleProgress[key] ?? []))?.id
  };
}

export function buildDashboard(store: DemoStore, user: UserRecord): DashboardSnapshot {
  const weakSpots = user.skillTags.slice(-2);
  return {
    role: user.role,
    activePaths: [...user.activeLearningPaths],
    streakDays: user.streakDays,
    hoursLogged: user.hoursLogged,
    modulesCompleted: user.modulesCompleted,
    badgesEarned: [...user.badges],
    weakSpots
  };
}
