import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { DemoStore } from "../store.ts";
import { currentUser } from "../services/auth.ts";
import { listLearningPaths, submitReflection } from "../services/learning.ts";

const reflectionSchema = z.object({
  pathId: z.string().min(1),
  moduleId: z.string().min(1),
  body: z.string().min(100)
});

export async function learningRoutes(app: FastifyInstance, store: DemoStore) {
  app.get("/learning/paths", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return listLearningPaths(store, user.id);
  });

  app.post("/learning/reflections", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    const body = reflectionSchema.parse(request.body);
    return submitReflection(store, user.id, body.pathId, body.moduleId, body.body);
  });
}
