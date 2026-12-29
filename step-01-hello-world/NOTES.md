# Step 01 notes: Hello World MCP server

Live server: https://learn-mcp-step-01.zeeshan-waseem.workers.dev/mcp
Route: Semester edition
Hours: in class 2 · at home 7.5 · total 9.5

## What I built and how to run it

A remote MCP server on Cloudflare Workers that speaks MCP 2026-07-28 (stateless: no `initialize` handshake, no sessions) over Streamable HTTP at `/mcp`. It has two read-only tools:

- `greet`: takes a `name` and returns "Hello, <name>! Welcome to Stockroom."
- `get_time`: returns the current date and time in UTC, or in an optional IANA time zone such as `Asia/Karachi`.

Files:

- `src/index.ts`: the Worker. It creates Cloudflare's `createMcpHandler` once and sends every request to it.
- `src/server.ts`: `createServer()` builds a fresh `McpServer` for each request and registers the two tools, with a Zod schema for every input and output.
- `test/stateless.test.ts`: sends 20 `greet` calls at once and checks that each reply matches its own request, so no state leaks between requests.
- `cloudflare.config.ts`: the Worker's name (`learn-mcp-step-01`), compatibility date and Workers Logs setting.

Commands, run from `step-01-hello-world/`:

```bash
npm install          # install the pinned dependencies
npm run dev          # local server at http://localhost:5173/mcp (Vite's default port)
npm run typecheck    # generate Cloudflare types, then type-check with tsc
npm test             # tests in the Workers runtime (Vitest + Cloudflare's plugin)
npm run deploy       # deploy to Cloudflare (cf deploy)
```

To inspect the local server: `npx @modelcontextprotocol/inspector@2.20.0 --cli http://localhost:5173/mcp --protocol-era modern --method tools/list`.

To connect a client, add the live URL above as a custom connector in Claude (Settings, Connectors, "No sign-in") or as a custom MCP server plugin in ChatGPT ("No authentication").

## My decisions

- **Input validation.** `name` is trimmed, 1 to 100 characters, and only letters in any language, numbers, spaces and `. , ' -`, so markup or control characters never reach the reply. `timezone` is at most 64 characters and must be a time zone the runtime knows.
- **ChatGPT fix: `.refine` instead of `.regex`.** ChatGPT first refused to add the server ("Some app settings were rejected"). Workers Logs showed its `server/discover` and `tools/list` calls both got 200, so the server was fine and ChatGPT was rejecting the tool list. The cause was the `\p{L}` (any letter) pattern that `.regex` copied into the published JSON Schema, which some regex engines can't compile. I moved the check into `.refine`, which runs only on the server, and wrote the rule in the field's description instead. The protection is the same, and ChatGPT then connected. Lesson: keep published schemas to simple, portable rules and enforce anything fancier on the server.
- **Origin check left at its default.** I first guessed ChatGPT was blocked by the handler's Origin check, but the logs showed ChatGPT sends no Origin header, so I didn't loosen it.
- **Workers Logs switched on** (`observability: { enabled: true }`) to debug the ChatGPT problem. I kept it on, because it's free at this scale and gives a record of every call. Each log entry includes the caller's IP address and city, stored only in my Cloudflare account.
- **Least-privilege Cloudflare sign-in.** I signed in with only the permissions this step needs (`account:read`, `user:read`, `workers:write`, `workers_scripts:write`, plus `workers_observability:read` for the logs), instead of the default list of about 480.
- **No secrets.** The server needs none, so there is no `.dev.vars` or `.dev.vars.example`.
- **`get_time` text.** It uses `timeStyle: "medium"`, so the reply names the zone once ("… 17:31:04 (UTC)") instead of twice ("UTC (UTC)").

## Calling the live server from a script

Cloudflare runs a Browser Integrity Check on every `*.workers.dev` address, and it can't be turned off for a workers.dev hostname ([Cloudflare docs](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#browser-integrity-check-on-workersdev)). It refuses requests that use a default library user agent, such as Python's `Python-urllib/3.x`, with **HTTP 403, Error 1010**, before the request reaches my Worker. Claude, ChatGPT, `curl` and the MCP Inspector are not affected.

To call the server from a script, send a descriptive `User-Agent` header, for example `User-Agent: learn-mcp-grader/1.0`. Checked on 29 December 2026: the same `tools/list` request got 403 as `Python-urllib/3.13` and 200 as `curl/8.7.1`.

The bootcamp's work-checker is making request with Python's default user agent, so its live check is getting 403 in response. I did report it through an issue ([panaversity/learn-mcp#51](https://github.com/panaversity/learn-mcp/issues/51)).

## Screenshots

- `claude.png`: Claude calling `greet` through the connector. Claude's tool panel shows the request (name: Zeeshan) and the response (the greeting).
- `chatgpt.png`: ChatGPT calling `greet` ("Greeted Zeeshan") and showing the greeting.
- `chatgpt-2.png`: ChatGPT's account of the same call: the tool `greet`, the input `{"name": "Zeeshan"}` and the output `{"greeting": "Hello, Zeeshan! Welcome to Stockroom."}`, matching the server. The raw record of each call is also in Workers Logs (Cloudflare dashboard, Workers & Pages, learn-mcp-step-01, Logs).

## Practice

Practice: 1 C, 2 D, 3 B, 4 A, 5 C, 6 A, 7 D, 8 C, 9 B, 10 D, 11 A, 12 D, 13 B, 14 B, 15 D

## Reflection

- What I learned: I learned that MCP 2026-07-28 is stateless i.e. it don't maintain any state between two requests. I learned about the Zod schema. Learned how to deploy Cloudflare worker using cf. Learned how to develop an actual MCP server, and how to add tools to it. Learned the basics of MCP inspector that what is its purpose and how do it work. After practice quiz related to this step, I reviewed my wrong answers and worked out why the right answer was the right choice. I read the corresponding concepts to make my understanding clear. I learned that Cloudflare workers can run Javascript, Typescript and WebAssembly, not native C library. So thats why a container is needed for such case. I understood what is Webassembly and how can it run C code, if its compiled. I was confused between compatibilityDate and  nodejs_compat flag. So I read it in detail and understood that what's the difference and why one is needed.
- What was hard, and how I got past it: During step development and deployment, I faced an issue where ChatGPT rejected the server, and didn't give any proper message too. So I did switch on the Worker logs, and through it I got to know that ChatGPT calls were succeeding but due to `\p{L}`regex in schema, it was giving problem. So fixed it using `.refine`. When at first I tried to use cf to login to cloudflare, it asked me full permissions to login to cloudflare, but than I re-initiated the cf login request with only required permissions for this step.
- What I will learn next on my own: I will learn how Regex differences between different engines, and more about MCP inspector working and Cloudflare workers observability.
