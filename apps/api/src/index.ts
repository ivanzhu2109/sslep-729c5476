import { createApp } from "./app.ts";

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";

const { app } = await createApp();
await app.listen({ port, host });

process.on("SIGTERM", async () => {
  await app.close();
  process.exit(0);
});
