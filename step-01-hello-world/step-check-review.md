# Check of step-01-hello-world before commit

Checked on 29 December 2026 with the work-checker skill. Pass and fail come from the code's report, [`step-check.md`](step-check.md) (no AI in it, saved unedited). The leads in part 2 are Claude's reading: check each quote yourself before you act on it.

**Where it ran:** your project thread, with `--run` and `--live`.

## 1. What the code found

1 exception, checked again after the step was committed (an earlier run also flagged a `nodejs_compat` comment, fixed by rewording it, and an uncommitted `package-lock.json`, cleared by the commit). In the code's own words, then the likely cause:

- [ ] **"The live server (--live): it answered HTTP 403: … Error 1010: Access denied"**. Likely because Cloudflare refuses the checker's Python user agent, not because of your server. The checker sets no `User-Agent` header (`scripts/check.py`, the `http()` function), so Python sends its default, `Python-urllib/3.x`: the same `tools/list` request sent with the user agent `Python-urllib/3.13` got 403, and with `curl/8.7.1` got 200 (both run on 29 December 2026). Error 1010 comes from Cloudflare's Browser Integrity Check, which refuses default library user agents, and it happens before your Worker runs. Claude and ChatGPT both reached the server (`claude.png`, `chatgpt.png`, and Workers Logs showed `openai-mcp/1.0.0` getting 200). Cloudflare's docs say this check can't be turned off for a workers.dev hostname, so `NOTES.md` now tells a script to send a descriptive `User-Agent` (section "Calling the live server from a script"). Reported to the bootcamp as [panaversity/learn-mcp#51](https://github.com/panaversity/learn-mcp/issues/51).

## 2. Claude's review: leads to check yourself

One line per Submission checklist item, in the README's order:

- [ ] **Fork synced with the bootcamp repo.** Evidence found: the bootcamp's latest `main` (`b6d3e5e`) is in your history (checked with git on 29 December 2026).
- [ ] **All code in `step-01-hello-world/` and pushed.** Evidence found: every file is in the step folder and committed (`5dd2f98`). At the time of this check, not yet pushed.
- [ ] **No secrets committed.** Evidence found: the code's secrets check found none, and the server needs no secrets, as `NOTES.md` says: "The server needs none, so there is no `.dev.vars` or `.dev.vars.example`."
- [ ] **Deployed to your own account, `/mcp` URL works.** Evidence found: `NOTES.md` line 3, "Live server: https://learn-mcp-step-01.zeeshan-waseem.workers.dev/mcp"; a `curl` call to it returned 200. See the exception in part 1 for the checker's 403.
- [ ] **Works in Claude.** Evidence found: `claude.png` shows "Used Stockroom Step 01: Greet a person" with Request "Name Zeeshan" and Response "Hello, Zeeshan! Welcome to Stockroom."
- [ ] **Works in ChatGPT.** Evidence found: `chatgpt.png` shows "Greeted Zeeshan"; `chatgpt-2.png` shows `mcp__Stockroom_Step_01__greet` with input `{"name": "Zeeshan"}`.
- [ ] **Screenshots committed as `claude.png` and `chatgpt.png`, private details cropped.** Evidence found: both files exist, plus `chatgpt-2.png`; the "ZW" avatar was cropped from `chatgpt-2.png`. Committed in `5dd2f98`.
- [ ] **NOTES.md starts with the live `/mcp` URL.** Evidence found (code check: yes).
- [ ] **Reflection, three lines in your own words.** Evidence found: "What I learned: I learned that MCP 2026-07-28 is stateless …" (`NOTES.md`, Reflection section). These are your words.
- [ ] **Tagged `step-01-done` and pushed.** At the time of this check, not yet tagged or pushed (code: "not tagged yet"): the tag goes on the commit that holds this report.
- [ ] **Submitted through the form.** Can't tell from the files: due at your class milestone.

Then any other lead:

- [x] **"What I built" and "My decisions" were drafted by Claude.** The notes template says the answers are yours. Quote: "ChatGPT fix: `.refine` instead of `.regex`. ChatGPT first refused to add the server …" (`NOTES.md`, My decisions). You reviewed both sections and kept them (see part 4).
- [ ] **Tool descriptions read well to a model.** Quote: "Returns a short, friendly greeting for one person by name. Use it when the user asks you to greet or say hello to someone." (`src/server.ts`, `greet`). Inputs are tight (length limits, a server-side character check), and annotations match: both tools `readOnlyHint: true`, `get_time` `idempotentHint: false`. No vague description found.
- [ ] **The test proves statelessness.** Quote: `describe("the server keeps no state between requests"` sends 20 names at once with `Promise.all` and checks each reply matches its own id and name (`test/stateless.test.ts`). It isn't empty or skipped.

## 3. Not checked

The checker's own call to the live `/mcp` URL (refused with 403, see the exception in part 1); the submission form.

## 4. Your decisions

- [x] Whether to report the Error 1010 refusal, since the bootcamp's own work-checker sends Python's default user agent. Decided: reported as [panaversity/learn-mcp#51](https://github.com/panaversity/learn-mcp/issues/51), and noted in `NOTES.md`.
- [x] Whether `My decisions` and `What I built` in `NOTES.md` say things the way you would. Decided: reviewed, and they are accurate.
