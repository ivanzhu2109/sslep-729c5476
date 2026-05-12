import type { BootstrapPayload } from "../../../packages/shared/src/index.ts";
import { jsonFetch } from "./api.ts";
import { renderApp } from "./view.ts";

const mount = document.getElementById("app");
if (!mount) {
  throw new Error("Missing app mount point");
}

let state: { payload?: BootstrapPayload; message?: string } = {};

async function loadWorkspace() {
  try {
    const payload = await jsonFetch<BootstrapPayload>("/api/bootstrap", { method: "GET" });
    state = { payload };
  } catch {
    state = {};
  }
  render();
}

async function login(email: string, password: string) {
  try {
    await jsonFetch<{ user: { id: string } }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    state.message = undefined;
    await loadWorkspace();
  } catch (error) {
    state.message = error instanceof Error ? error.message : "Login failed";
    render();
  }
}

async function logout() {
  await jsonFetch("/api/auth/logout", { method: "POST" });
  state = {};
  render();
}

function render() {
  renderApp(mount, {
    payload: state.payload,
    message: state.message,
    onLogin: login,
    onLogout: logout
  });
}

await loadWorkspace();
