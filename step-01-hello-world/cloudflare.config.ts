import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		// Each step deploys as its own Worker, so earlier steps stay live while they are graded.
		name: "learn-mcp-step-01",
		// Today's date in UTC. From 2026-08-04 on, Node.js compatibility is on by default,
		// so no Node.js compatibility flag is needed.
		compatibilityDate: "2026-12-24",
		entrypoint,
		// Workers Logs: record each request so we can read them in the
		// dashboard or stream them with `cf observability tail`.
		observability: { enabled: true },
	},
});
