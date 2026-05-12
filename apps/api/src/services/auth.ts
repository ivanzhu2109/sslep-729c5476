import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { FastifyRequest } from "fastify";
import type { DemoStore } from "../store.ts";
import { userByEmail, userById } from "../store.ts";
import type { UserProfile, UserRecord } from "../../../packages/shared/src/index.ts";

const SESSION_COOKIE = "skillforge_session";
const SESSION_TTL_SECONDS = 24 * 60 * 60;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const JWT_SECRET = process.env.JWT_SECRET ?? "skillforge-social-demo-secret";

export interface LoginResult {
  user: UserProfile;
  token: string;
}

export function sessionCookieName() {
  return SESSION_COOKIE;
}

export function login(store: DemoStore, email: string, password: string): LoginResult {
  const record = userByEmail(store, email);
  const failureState = store.loginFailures.get(email.toLowerCase());
  if (failureState?.lockedUntil && failureState.lockedUntil > Date.now()) {
    const lockedFor = Math.ceil((failureState.lockedUntil - Date.now()) / 1000);
    throw new Error(`Account locked for ${lockedFor} seconds`);
  }

  if (!record || !bcrypt.compareSync(password, record.passwordHash)) {
    const nextState = {
      count: (failureState?.count ?? 0) + 1,
      lockedUntil: undefined as number | undefined
    };
    if (nextState.count >= 5) {
      nextState.lockedUntil = Date.now() + LOCKOUT_WINDOW_MS;
      nextState.count = 0;
    }
    store.loginFailures.set(email.toLowerCase(), nextState);
    throw new Error("Invalid credentials");
  }

  store.loginFailures.delete(email.toLowerCase());
  const token = jwt.sign(
    { sub: record.id, role: record.role, name: record.name },
    JWT_SECRET,
    { expiresIn: SESSION_TTL_SECONDS }
  );
  store.sessions.set(token, {
    userId: record.id,
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000
  });

  return {
    user: sanitizeUser(record),
    token
  };
}

export function logout(store: DemoStore, token?: string) {
  if (token) {
    store.sessions.delete(token);
  }
}

export function sanitizeUser(record: Pick<UserRecord, "id" | "name" | "email" | "role" | "department" | "skillTags">): UserProfile {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    department: record.department,
    skillTags: [...record.skillTags]
  };
}

export function currentUser(request: FastifyRequest, store: DemoStore): UserProfile | undefined {
  const token = request.cookies[SESSION_COOKIE];
  if (!token) {
    return undefined;
  }

  try {
    jwt.verify(token, JWT_SECRET);
  } catch {
    return undefined;
  }

  const session = store.sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    return undefined;
  }

  const record = userById(store, session.userId);
  return record ? sanitizeUser(record) : undefined;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS
  };
}
