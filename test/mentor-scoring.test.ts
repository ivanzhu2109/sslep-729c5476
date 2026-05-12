import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/api/src/store.ts";
import { rankMentors } from "../apps/api/src/services/mentors.ts";

test("ranks the closest mentor first for the demo learner", () => {
  const store = createStore();
  const ranked = rankMentors(store, "user-learner", "fastify");
  assert.equal(ranked[0]?.mentor.id, "user-mentor-1");
  assert.ok(ranked[0]?.score >= ranked[1]!.score);
});
