# Step 00: Readiness check — my notes

Status: done. All seven checks passed (check 6 on the second try).

## Tool versions (on my Mac)

| Tool | Version | OK? |
| --- | --- | --- |
| node (needs 24.22.1 or later) | v24.22.3 | Yes |
| npm | 11.19.1 | Yes |
| git | 2.39.5 (Apple Git-154) | Yes |
| npx cf | 1.1.0 | Yes |

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes | Nothing needed. Forked and cloned with GitHub Desktop; committed, tagged `step-00-done` and pushed this file myself. |
| 2. The terminal | Yes | Nothing needed. `export` sets a variable only for that terminal session, so a new window starts without it. |
| 3. Reading TypeScript | Yes | Nothing needed. Got all three: failed validation (2.5 is not a whole number), `await` waits for the response, a 404 returns ok: false with the status. |
| 4. HTTP, JSON and APIs | Yes | Nothing needed. Status 200, content-type application/json; charset=utf-8, default_branch "main", a missing repo gives 404. |
| 5. SQL basics | Yes | Nothing needed. One row, Karachi Foods 500 (WHERE drops the 50 order before GROUP BY). orders.customer_id is a foreign key to the primary key customers.id. |
| 6. Keeping secrets safe | Yes, on the second try | First try missed the production command. Reading for it: 17.8 "Where do the secrets live?" and field guide F6 "Secrets". Now: local in .dev.vars (git-ignored), production with `cf workers secrets update NEON_URL`, a leaked key gets rotated and the old one revoked. |
| 7. Working with Claude in a Claude project | Yes | Nothing needed. Project has my local clone, my GitHub fork and a "never commit or push" rule. Installed the `mcp-server-dev` plugin; `build-mcp-server` works in a new thread. Claude made no commits. |

## Reflection

- What I learned: how to fork the repo, clone it to my laptop and set up the requirements (Node, npm, the Cloudflare CLI). I also learned how secrets reach the code locally (`.dev.vars`) and in production (`cf workers secrets`).
- What was hard and how I got past it: TypeScript is new to me, so the example code took time. I worked through the concepts the test asked about (Zod schemas, async/await, status checks) until it made sense.
- What I will learn next on my own: TypeScript's code structure and core concepts.
