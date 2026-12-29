import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";

// These tests run inside the real Workers runtime (Cloudflare's Vitest plugin)
// and call the Worker's own fetch handler, exactly as a client request would.

const PROTOCOL_VERSION = "2026-07-28";

/** Sends one MCP tools/call request for `greet` and returns the parsed JSON reply. */
async function callGreet(name: string, id: number): Promise<unknown> {
	const response = await exports.default.fetch("http://localhost/mcp", {
		method: "POST",
		headers: {
			// A real HTTP request always carries a Host header, and the handler
			// rejects requests without one. A call made inside the test runtime
			// has none, so we add it here.
			Host: "localhost",
			"Content-Type": "application/json",
			Accept: "application/json, text/event-stream",
			// Since 2026-07-28 the method and tool name travel in headers too,
			// and the server checks they match the body.
			"MCP-Protocol-Version": PROTOCOL_VERSION,
			"Mcp-Method": "tools/call",
			"Mcp-Name": "greet",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientCapabilities": {},
				},
				name: "greet",
				arguments: { name },
			},
		}),
	});
	expect(response.status).toBe(200);
	return response.json();
}

describe("the server keeps no state between requests", () => {
	it("answers 20 concurrent greet calls, each with its own name", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `Customer ${i + 1}`);

		// Start all 20 requests at once, then wait for every reply.
		const replies = await Promise.all(names.map((name, i) => callGreet(name, i + 1)));

		replies.forEach((reply, i) => {
			const expected = `Hello, ${names[i]}! Welcome to Stockroom.`;
			expect(reply).toMatchObject({
				jsonrpc: "2.0",
				id: i + 1,
				result: {
					content: [{ type: "text", text: expected }],
					structuredContent: { greeting: expected },
				},
			});
		});
	});
});
