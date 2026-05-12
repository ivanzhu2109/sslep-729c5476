import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { DemoStore } from "../store.ts";
import { currentUser } from "../services/auth.ts";
import { addComment, bookmarkPost, createPost, likePost, listFeed } from "../services/feed.ts";

const postSchema = z.object({
  body: z.string().min(1).max(2000),
  skillTags: z.array(z.string().min(1)).max(5)
});

const commentSchema = z.object({
  body: z.string().min(1).max(2000),
  parentCommentId: z.string().optional()
});

export async function feedRoutes(app: FastifyInstance, store: DemoStore) {
  app.get("/feed", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return listFeed(store, user.id);
  });

  app.post("/feed", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    const body = postSchema.parse(request.body);
    return createPost(store, user.id, body.body, body.skillTags);
  });

  app.post("/feed/:postId/like", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return likePost(store, (request.params as { postId: string }).postId);
  });

  app.post("/feed/:postId/bookmark", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    return bookmarkPost(store, (request.params as { postId: string }).postId);
  });

  app.post("/feed/:postId/comments", async (request, reply) => {
    const user = currentUser(request, store);
    if (!user) {
      reply.code(401);
      return { message: "Not authenticated" };
    }
    const body = commentSchema.parse(request.body);
    return addComment(store, (request.params as { postId: string }).postId, user.id, body.body, body.parentCommentId);
  });
}
