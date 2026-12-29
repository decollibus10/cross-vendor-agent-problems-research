# Do approval boxes show the real action? (run 2026-12-29)

Real agents and real apps, driven by a scripted fake model. No real accounts or paid calls. Nothing was approved.

- **Apps:** T3 Code 0.1.18, Zed 1.33.0.
- **Agents:** Claude Code 2.1.358 (T3 Code) / claude-agent-acp 0.120.1 (Zed), Codex 0.180.0 (codex-acp 2.18.0 in Zed), Gemini CLI 0.74.1, OpenCode 1.19.6, Copilot CLI 1.0.129.
- Gemini and Copilot ran in T3 Code through its "local ACP command" option, not a built-in connection.

YES = shown at once. CLICK = only after opening details. NO = not found on screen.

| App | Agent | Long command | File edit (the change itself) | Tool call arguments |
|---|---|---|---|---|
| T3 Code | Claude | YES | NO | YES |
| T3 Code | Codex | YES | NO | CLICK |
| T3 Code | Gemini | YES | NO | YES (server name missing) |
| T3 Code | Copilot | YES | NO | CLICK |
| Zed | Claude | YES | YES | CLICK |
| Zed | Codex | YES | YES | NO |
| Zed | Gemini | YES | YES | YES (server name only on an "allow all" button) |
| Zed | OpenCode | YES | YES | NO (details open to `{}`) |
| Zed | Copilot | YES | YES | CLICK (server name missing) |

T3 Code: YES 6, CLICK 2, NO 4 of 12. Zed: YES 11, CLICK 2, NO 2 of 15. Together: YES 17, CLICK 4, NO 6 of 27.

T3 Code with OpenCode was also run, but those results are not published here yet.

## Where the detail gets lost
- **T3 Code edits:** every agent supplied the change to its host over ACP in the probe runs; the T3 Code box shows only the file name.
- **OpenCode tool calls in Zed:** over ACP, OpenCode sends empty arguments (`{}`) until after the answer (4 of 4 runs), so Zed cannot show them.
- **Codex tool calls in Zed:** the arguments arrive in an earlier message; the box shows only `ledger: transfer_funds`, with no details control.

## Limits
- Most boxes were captured once, on one version of each app. No phone apps.
- T3 Code's built-in Copilot connection was not tested (it needs a GitHub login). Zed 1.34.0 was tagged but had no build to download.
- The model was fake, so this says nothing about how real models behave.
- It is unknown whether anyone would pay for a fix.

## Files
- `screens/`: `<agent>-<case>-card.png` is T3 Code (`codexB` is Codex, `copilotacp` is Copilot). `z-<agent>.<case>.png` is Zed, and `zx-` is Zed with the details opened.
- `wire/`: the permission request each agent sent over ACP.
- `harness/`: the test scripts. They have paths from the test machine hard-coded and need the agents and apps installed separately. The two launch wrappers (`t3.sh`, `zed.sh`) are not included because they only held machine-specific settings, so `shot.mjs` and `expand.mjs` need your own `t3.sh` that runs the T3 Code command line.
