import type { FastifyInstance } from "fastify";
import type { DemoStore } from "../store.ts";
import { currentUser } from "../services/auth.ts";
import { listNotifications, markNotificationRead, unreadCount } from "../services/notifications.ts";

export async function notificationRoutes(app: FastifyInstance, store: DemoStore) {
  app.get("/notifications", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return {
      items: listNotifications(store, user.id),
      unreadCount: unreadCount(store, user.id)
    };
  });

  app.post("/notifications/:id/read", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return markNotificationRead(store, (request.params as { id: string }).id, user.id);
  });

  app.get("/notifications/stream", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }

    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream",
      Connection: "keep-alive",
      "Cache-Control": "no-cache"
    });

    const push = () => {
      reply.raw.write(`event: unread\ndata: ${JSON.stringify({ unreadCount: unreadCount(store, user.id) })}\n\n`);
    };

    push();
    const timer = setInterval(push, 30000);
    request.raw.on("close", () => {
      clearInterval(timer);
    });
  });
}
