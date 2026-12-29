import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Schemas: one Zod schema per input and output. Each gives us three things:
// the TypeScript type, the runtime check, and the JSON Schema the model reads.
// ---------------------------------------------------------------------------

const GreetInput = z.object({
	name: z
		.string()
		.trim()
		.min(1, "name must not be empty")
		.max(100, "name must be 100 characters or fewer")
		// Letters (any language), spaces and a little punctuation only, so
		// control characters or markup never end up in the reply. Checked with
		// .refine on the server, not .regex, so the JSON Schema sent to clients
		// carries no \p{…} pattern: some clients' regex engines reject it.
		.refine((value) => /^[\p{L}\p{M}\p{N} .,'’-]+$/u.test(value), "name may contain only letters, numbers, spaces and . , ' -")
		.describe(
			"The name of the person to greet, for example 'Ayesha' or 'ذیشان'. Letters in any language, numbers, spaces and . , ' - only; 1 to 100 characters.",
		),
});

const GreetOutput = z.object({
	greeting: z.string().describe("The greeting text."),
});

/** True if the runtime knows this IANA time zone (for example "Asia/Karachi"). */
function isKnownTimeZone(timeZone: string): boolean {
	try {
		new Intl.DateTimeFormat("en-US", { timeZone });
		return true;
	} catch {
		return false;
	}
}

const GetTimeInput = z.object({
	timezone: z
		.string()
		.trim()
		.max(64, "timezone must be 64 characters or fewer")
		.regex(/^[A-Za-z0-9_+\-/]+$/, "timezone must look like 'Region/City', for example 'Asia/Karachi'")
		.refine(isKnownTimeZone, "unknown timezone: use an IANA name such as 'Asia/Karachi', 'Europe/London' or 'UTC'")
		.optional()
		.describe("Optional IANA time zone name, for example 'Asia/Karachi' or 'America/New_York'. Leave it out for UTC."),
});

const GetTimeOutput = z.object({
	timezone: z.string().describe("The time zone used."),
	localTime: z.string().describe("The current date and time in that time zone, in a readable form."),
	utcIso: z.string().describe("The same moment in UTC, in ISO 8601 format."),
});

/**
 * Builds a brand-new MCP server for ONE request.
 *
 * The handler in index.ts calls this on every request, so nothing from one
 * request (or one user) can leak into the next. Tools are registered here,
 * inside the factory, never on a server kept at module level.
 */
export function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-01",
		version: "1.0.0",
	});

	server.registerTool(
		"greet",
		{
			title: "Greet a person",
			description:
				"Returns a short, friendly greeting for one person by name. Use it when the user asks you to greet or say hello to someone.",
			inputSchema: GreetInput,
			outputSchema: GreetOutput,
			// Hints for the client: this tool only reads, changes nothing and
			// talks to no outside system, so it is safe to call freely.
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ name }) => {
			const output = { greeting: `Hello, ${name}! Welcome to Stockroom.` };
			return {
				content: [{ type: "text", text: output.greeting }],
				structuredContent: output,
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Returns the current date and time, in UTC or in an optional IANA time zone such as 'Asia/Karachi'. Use it when the user asks what time or date it is somewhere.",
			inputSchema: GetTimeInput,
			outputSchema: GetTimeOutput,
			// Read-only, but not idempotent: the answer changes every second.
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
		},
		async ({ timezone }) => {
			const timeZone = timezone ?? "UTC";
			const now = new Date();
			// timeStyle "medium" leaves the zone out of the time itself, so the
			// text names it once: "... 17:31:04 (UTC)", not "... 17:31:04 UTC (UTC)".
			const localTime = new Intl.DateTimeFormat("en-GB", {
				timeZone,
				dateStyle: "full",
				timeStyle: "medium",
			}).format(now);
			const output = { timezone: timeZone, localTime, utcIso: now.toISOString() };
			return {
				content: [{ type: "text", text: `It is ${localTime} (${timeZone}).` }],
				structuredContent: output,
			};
		},
	);

	return server;
}
