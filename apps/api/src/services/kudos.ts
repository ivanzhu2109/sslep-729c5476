import type { DemoStore } from "../store.ts";
import { nowIso, userById } from "../store.ts";
import type { KudoEntry } from "../../../packages/shared/src/index.ts";

function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function listKudos(store: DemoStore, userId: string) {
  return store.kudos.filter((item) => item.giverId === userId || item.recipientId === userId);
}

export function giveKudos(store: DemoStore, giverId: string, recipientId: string, note: string) {
  if (note.trim().length < 10) {
    throw new Error("Kudos note is too short");
  }

  const giver = userById(store, giverId);
  const recipient = userById(store, recipientId);
  if (!giver || !recipient) {
    throw new Error("Peer not found");
  }

  const today = dayKey();
  const count = store.kudos.filter(
    (entry) => entry.giverId === giverId && entry.createdAt.slice(0, 10) === today
  ).length;
  if (count >= 5) {
    throw new Error("Daily kudos limit reached");
  }

  const entry: KudoEntry = {
    id: `kudo-${crypto.randomUUID()}`,
    giverId,
    recipientId,
    note,
    createdAt: nowIso()
  };

  store.kudos.unshift(entry);
  return entry;
}
