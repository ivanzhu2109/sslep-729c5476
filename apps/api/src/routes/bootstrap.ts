import type { FastifyInstance } from "fastify";
import type { DemoStore } from "../store.ts";
import { currentUser } from "../services/auth.ts";
import { buildBootstrap } from "../services/analytics.ts";

export async function bootstrapRoutes(app: FastifyInstance, store: DemoStore) {
  app.get("/bootstrap", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return buildBootstrap(store, user);
  });
}
