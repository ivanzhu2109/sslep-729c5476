import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { DemoStore } from "../store.ts";
import { currentUser } from "../services/auth.ts";
import { rankMentors, requestMentor } from "../services/mentors.ts";

const requestSchema = z.object({
  skillTag: z.string().min(1)
});

export async function mentorRoutes(app: FastifyInstance, store: DemoStore) {
  app.get("/mentors/match", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return rankMentors(store, user.id, user.skillTags[0]).slice(0, 5);
  });

  app.post("/mentors/requests", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    const body = requestSchema.parse(request.body);
    return requestMentor(store, user.id, body.skillTag);
  });
}
