import type { FastifyInstance } from "fastify";
import type { DemoStore } from "../store.ts";
import { currentUser } from "../services/auth.ts";
import { buildAnalytics, exportAnalyticsCsv } from "../services/analytics.ts";

export async function analyticsRoutes(app: FastifyInstance, store: DemoStore) {
  app.get("/analytics/summary", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return buildAnalytics(store);
  });

  app.get("/analytics/summary.csv", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return reply
      .type("text/csv")
      .header("Content-Disposition", "attachment; filename=skillforge-analytics.csv")
      .send(exportAnalyticsCsv(buildAnalytics(store)));
  });
}
