import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import type { DemoStore } from "./store.ts";
import { createStore } from "./store.ts";
import { renderIndexHtml, bundleFrontend, readStyles } from "./frontend.ts";
import { authRoutes } from "./routes/auth.ts";
import { bootstrapRoutes } from "./routes/bootstrap.ts";
import { feedRoutes } from "./routes/feed.ts";
import { learningRoutes } from "./routes/learning.ts";
import { mentorRoutes } from "./routes/mentors.ts";
import { notificationRoutes } from "./routes/notifications.ts";
import { analyticsRoutes } from "./routes/analytics.ts";

export interface AppContext {
  app: ReturnType<typeof Fastify>;
  store: DemoStore;
}

export async function createApp() {
  const app = Fastify({ logger: false });
  const store = createStore();
  const frontendBundle = await bundleFrontend();
  const styles = await readStyles();

  await app.register(cors, { origin: true, credentials: true });
  await app.register(cookie);

  app.get("/healthz", async () => ({ ok: true }));
  app.get("/", async (_request, reply) => reply.type("text/html").send(renderIndexHtml()));
  app.get("/styles.css", async (_request, reply) => reply.type("text/css").send(styles));
  app.get("/app.js", async (_request, reply) => reply.type("application/javascript").send(frontendBundle));

  await app.register(async (api) => {
    await authRoutes(api, store);
    await bootstrapRoutes(api, store);
    await feedRoutes(api, store);
    await learningRoutes(api, store);
    await mentorRoutes(api, store);
    await notificationRoutes(api, store);
    await analyticsRoutes(api, store);
  }, { prefix: "/api" });

  return { app, store } satisfies AppContext;
}
