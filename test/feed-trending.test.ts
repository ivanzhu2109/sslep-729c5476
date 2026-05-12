import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/api/src/store.ts";
import { trendingTopics } from "../apps/api/src/services/feed.ts";

test("builds a short trending list from recent feed posts", () => {
  const store = createStore();
  const topics = trendingTopics(store);
  assert.ok(topics.includes("coaching"));
  assert.ok(topics.length <= 5);
});
