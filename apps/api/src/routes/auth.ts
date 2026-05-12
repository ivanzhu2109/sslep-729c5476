import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { DemoStore } from "../store.ts";
import {
  currentUser,
  login,
  logout,
  sessionCookieName,
  sessionCookieOptions
} from "../services/auth.ts";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function authRoutes(app: FastifyInstance, store: DemoStore) {
  app.post("/auth/login", async (request, reply) => {
    const body = loginSchema.parse(request.body);
    try {
      const result = login(store, body.email, body.password);
      reply.setCookie(sessionCookieName(), result.token, sessionCookieOptions());
      return { user: result.user };
    } catch (error) {
      reply.code(401);
      return { message: error instanceof Error ? error.message : "Login failed" };
    }
  });

  app.post("/auth/logout", async (request, reply) => {
    const token = request.cookies[sessionCookieName()];
    logout(store, token);
    reply.clearCookie(sessionCookieName(), { path: "/" });
    return { ok: true };
  });

  app.get("/auth/me", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return { user };
  });
}
