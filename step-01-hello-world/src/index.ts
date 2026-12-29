import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.ts";

// Created ONCE, when the Worker starts. The handler holds no request data:
// for each request it calls createServer() to build a fresh MCP server.
// It answers only at /mcp (other paths get 404) and, by default, checks the
// Host and browser Origin headers against localhost and workers.dev.
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
	fetch(request, env, ctx): Promise<Response> {
		return mcpHandler(request, env, ctx);
	},
} satisfies ExportedHandler;
