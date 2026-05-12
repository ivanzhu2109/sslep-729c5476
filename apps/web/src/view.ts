import type { BootstrapPayload, Role } from "../../../packages/shared/src/index.ts";

const roleLabels: Record<Role, string> = {
  admin: "Admin",
  mentor: "Mentor",
  learner: "Learner",
  "cohort-lead": "Cohort Lead"
};

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  children: Array<Node | string> = []
) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, value);
  }
  for (const child of children) {
    node.append(child instanceof Node ? child : document.createTextNode(child));
  }
  return node;
}

function card(title: string, value: string, accent?: string) {
  return el("section", { class: "card metric" }, [
    el("div", { class: "metric-label" }, [title]),
    el("div", { class: "metric-value", style: accent ? `color:${accent}` : "" }, [value])
  ]);
}

function renderLogin(onSubmit: (email: string, password: string) => Promise<void>, message?: string) {
  const form = el("form", { class: "login-panel" }, [
    el("h1", {}, ["SkillForge Social"]),
    el("p", { class: "muted" }, [
      "Sign in with the demo users from the seed data to inspect role-specific views."
    ]),
    el("label", { class: "field" }, [
      el("span", {}, ["Email"]),
      el("input", { name: "email", type: "email", value: "learner@skillforge.local" })
    ]),
    el("label", { class: "field" }, [
      el("span", {}, ["Password"]),
      el("input", { name: "password", type: "password", value: "password123" })
    ]),
    el("button", { type: "submit" }, ["Enter workspace"])
  ]);

  if (message) {
    form.append(el("div", { class: "error" }, [message]));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    await onSubmit(email, password);
  });

  return form;
}

function renderFeedSection(payload: BootstrapPayload) {
  const posts = payload.feed.posts.slice(0, 3).map((post) =>
    el("article", { class: "card feed-post" }, [
      el("div", { class: "post-meta" }, [post.skillTags.join(" · ")]),
      el("p", {}, [post.body]),
      el("div", { class: "tiny" }, [`${post.likes} likes`, `${post.bookmarks} bookmarks`, `${post.comments.length} threads`])
    ])
  );

  return el("section", { class: "stack" }, [
    el("h2", {}, ["Social feed"]),
    ...posts
  ]);
}

function renderPathsSection(payload: BootstrapPayload) {
  const pathCards = payload.paths.map((path) =>
    el("article", { class: "card path-card" }, [
      el("div", { class: "post-meta" }, [path.topic, path.difficulty]),
      el("h3", {}, [path.title]),
      el("p", { class: "muted" }, [`${path.modules.length} sequential modules`]),
      el(
        "ul",
        {},
        path.modules.map((module) =>
          el("li", {}, [
            `${module.title} `,
            module.unlocked ? "(unlocked)" : "(locked)"
          ])
        )
      )
    ])
  );

  return el("section", { class: "stack" }, [
    el("h2", {}, ["Learning paths"]),
    ...pathCards
  ]);
}

function renderSideRail(payload: BootstrapPayload) {
  return el("aside", { class: "stack" }, [
    el("section", { class: "card" }, [
      el("h2", {}, ["Recommendations"]),
      ...payload.recommendations.map((item) =>
        el("div", { class: "recommendation" }, [
          el("strong", {}, [item.title]),
          el("span", { class: "muted" }, [item.reason])
        ])
      )
    ]),
    el("section", { class: "card" }, [
      el("h2", {}, ["Notifications"]),
      el("div", { class: "metric-value" }, [String(payload.notifications.unreadCount)]),
      el("div", { class: "muted" }, ["Unread items in the current queue"])
    ]),
    el("section", { class: "card" }, [
      el("h2", {}, ["Trending topics"]),
      el("div", { class: "tags" }, payload.feed.trendingTopics.map((topic) => el("span", { class: "tag" }, [topic])))
    ]),
    el("section", { class: "card" }, [
      el("h2", {}, ["Leaderboard"]),
      ...payload.analytics.leaderboard.slice(0, 4).map((row) =>
        el("div", { class: "leader-row" }, [
          el("span", {}, [row.userId]),
          el("strong", {}, [String(row.points)])
        ])
      )
    ])
  ]);
}

function renderWorkspace(payload: BootstrapPayload, onLogout: () => Promise<void>) {
  const root = el("div", { class: "workspace" }, [
    el("header", { class: "hero card" }, [
      el("div", {}, [
        el("div", { class: "eyebrow" }, ["Self-hosted learning experience"]),
        el("h1", {}, [`Welcome, ${payload.me.name}`]),
        el("p", { class: "muted" }, [
          `You are logged in as ${roleLabels[payload.me.role]}. The layout keeps the main learning, social, and analytics surfaces visible.`
        ])
      ]),
      el("div", { class: "hero-actions" }, [
        el("button", { type: "button", class: "secondary" }, [payload.me.email]),
        el("button", { type: "button", class: "secondary logout" }, ["Log out"])
      ])
    ]),
    el("section", { class: "metrics" }, [
      card("Streak", `${payload.dashboard.streakDays} days`, "#7ad7ff"),
      card("Hours logged", String(payload.dashboard.hoursLogged), "#f7c46c"),
      card("Modules", String(payload.dashboard.modulesCompleted), "#8ae16d"),
      card("Unread", String(payload.notifications.unreadCount), "#f26d6d")
    ]),
    el("div", { class: "layout" }, [
      el("main", { class: "stack" }, [renderFeedSection(payload), renderPathsSection(payload)]),
      renderSideRail(payload)
    ])
  ]);

  root.querySelector(".logout")?.addEventListener("click", async () => {
    await onLogout();
  });

  return root;
}

export function renderApp(
  mount: HTMLElement,
  options: {
    onLogin: (email: string, password: string) => Promise<void>;
    onLogout: () => Promise<void>;
    payload?: BootstrapPayload;
    message?: string;
  }
) {
  mount.replaceChildren();
  if (!options.payload) {
    mount.append(renderLogin(options.onLogin, options.message));
    return;
  }
  mount.append(renderWorkspace(options.payload, options.onLogout));
}
