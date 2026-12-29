# Unsolved problems for people using AI agents from several vendors

Researched 2026-12-29. **One idea is worth testing, one is a weak backup, and the other 13 were rejected.** The area covered is permissions and approvals, where every vendor has its own rules and prompts.

**Update, same day:** the 48-hour test for idea 1 has been run. The idea survived but got smaller: plain shell commands are mostly shown properly now, while file edits and tool-call details often are not. See [the results](approval-kill-test/RESULTS.md).

## Top of the list (only 2 survived, not 5)

Scores are my judgement, 1–5.

| | Pain | Frequency | Would pay | Hard for one lab | 2-week build | Low native risk | Total |
|---|---|---|---|---|---|---|---|
| **1. Approval prompts that hide the real action** | 4: people approve blind | 4: recurs across vendors | 1: no evidence found | 4: spans rival agents and apps | 4: test kit plus small library | 2: a protocol fix is in preview | **19** |
| **2. No shared record of who approved what** | 3: hurts at audit time | 3: four products | 3: requests cite SOC 2 | 4: needs every vendor's logs | 3: log formats differ | 2: a standard is in progress | **18** |

## 1. Approval prompts that hide the real action

**Problem:** When you run one vendor's agent inside another company's app, the approval box may show a vague label instead of the actual command, edit or tool call.

**Who has it:** People using Claude, Codex, Copilot, OpenCode or Antigravity inside apps like T3 Code and Zed.
- [Claude in Zed, Sept 2](https://github.com/agentclientprotocol/claude-agent-acp/issues/1068): the prompt showed the model's description instead of the command. It got 32 reactions and is now closed.
- [Claude in T3 Code, Oct 16](https://github.com/pingdotgg/t3code/issues/20146): "too vague for an informed decision and might be entirely incorrect."
- [Codex in T3 Code, Nov 13](https://github.com/pingdotgg/t3code/issues/35875): shows the reason, not the command.
- [OpenCode in T3 Code, Nov 15](https://github.com/pingdotgg/t3code/issues/37224): shows only `*`.
- [Claude edits in T3 Code, Nov 24](https://github.com/pingdotgg/t3code/issues/42390): shows only the file name; "The user approves blind."
- [Copilot in Zed, Aug 2](https://github.com/github/copilot-cli/issues/4335): the title is a summary, and the real command is buried in the data.
- [Claude edits, Dec 27](https://github.com/agentclientprotocol/claude-agent-acp/issues/1968): approval can show a different change from the one written.

Several of these are closed, so each case can be fixed. The pattern is that each app and vendor pairing gets fixed separately.

**Closest solutions and the gap:**
- **[ACP test kit](https://github.com/agentclientprotocol/acp-tck)** is the official tester for Agent Client Protocol, the shared agent-to-app standard. It checks that a rejection is honoured. I found no test that the request reveals the real command.
- **[ACP fixture agent](https://github.com/RAIT-09/acp-fixture-agent)** is a fake agent for testing apps. It sends sample permission requests, not real vendors' ones.
- **[Consent-integrity paper](https://arxiv.org/abs/2606.02668)** names this exact property, but offers only a prototype.
- **Gap:** I found nothing that runs real agents through real apps and checks that the box shows the exact action.

**Main threat:** ACP version 2, now in preview, adds a structured command field. An [open proposal](https://github.com/agentclientprotocol/agent-client-protocol/pull/2853) would bring it to version 1. That covers shell commands, but not edits, tool arguments or how each app displays them.

**Label: PARTIAL.** The missing part is an end-to-end check of what the person actually sees.

**First version:** a pass/fail grid of agents against apps, plus a small library that turns every vendor's request into one honest format.

**48-hour test:** Run current Claude, Codex, Gemini, OpenCode and Copilot in T3 Code and Zed. Give each one long command, one file edit and one tool call. If every box shows the exact action, the idea is dead.

## 2. No shared record of who approved what

**Problem:** Across several agents, you can't reliably show whether a person, a saved rule or automation approved an action.

**Who has it:** Teams facing audits.
- [Cursor forum, Mar 30](https://forum.cursor.com/t/platform-level-audit-trail-for-agent-tool-call-proposals-and-user-approval-decisions/156247): asks for an approval trail and cites SOC 2 and HIPAA.
- [Copilot, Dec 3](https://github.com/github/copilot-cli/issues/5657), [Claude Code, Dec 8](https://github.com/anthropics/claude-code/issues/115268) and [OpenCode, Dec 14](https://github.com/anomalyco/opencode/issues/70956) have related complaints.
- [A fintech preparing for SOC 2](https://arxiv.org/abs/2610.28683) found 71 of 263 merges rested only on an approval an agent had submitted through the lead's account.

**Closest solutions and the gap:**
- **[DenyHolds](https://github.com/reedme17/denyholds)** tests whether agents' own records are right. It reports that the documented Codex and Gemini fields give wrong numbers. It doesn't collect records.
- **[Claude Code's event log](https://code.claude.com/docs/en/monitoring-usage.md)** records decisions, for Claude only.
- **[OpenTelemetry proposal](https://github.com/open-telemetry/semantic-conventions-genai/pull/844)** defines a common format. It is still open.
- **Gap:** I found no tool that gathers existing agents' decisions into one record.

**Label: PARTIAL.** The missing part is a cross-vendor collector.

**48-hour test:** In four agents, trigger one human approval, one saved-rule approval and one timeout. If their logs already tell these apart, a simple log export is enough and the idea is dead.

## Rejected

| Candidate | Why it died |
|---|---|
| Deny rules that don't hold | CROWDED: [DenyHolds](https://github.com/reedme17/denyholds), [guardcheck](https://github.com/Cole-Z/guardcheck), [agentfence](https://github.com/Lonkins/agentfence), [hookconf](https://github.com/th3nolo/hookconf) |
| Updates that change permissions | A thin add-on to those same test kits |
| Cleaning up "always allow" lists | CROWDED: [PermitLint](https://dev.to/nekoautomata/permitlint-audit-claude-code-and-codex-permissions-locally-43em), [claude-permission-doctor](https://github.com/nrzz/claude-permission-doctor), [agent-policy-lens](https://github.com/yushizehuohuo-gif/agent-policy-lens). Revoking across vendors still looks open |
| Claude-to-Codex delegation losing approvals | CROWDED: [claude-coding-hub](https://github.com/ShawnJoshua03/claude-coding-hub), [subagent-mcp](https://github.com/BlueMonkey262/subagent-mcp), [claude-codex-bridge](https://github.com/Alexander-Stulov/claude-codex-bridge) |
| One policy file for all agents | CROWDED (agent-perms, gperm, axconfig), and I found fewer than 3 direct complaints |
| Approving from your phone | CROWDED: [nexting](https://github.com/Nexting-ai/nexting), [untether](https://github.com/littlebearapps/untether), [pilothouse](https://github.com/aemresrbyk/pilothouse) |
| Alerts when an agent is waiting | CROWDED: overlaps the phone tools |
| Blocking destructive commands | CROWDED: led by [destructive_command_guard](https://github.com/Dicklesworthstone/destructive_command_guard) |
| Protecting secrets and `.env` files | CROWDED: agent-guard, env-secrets-guard and others |
| Unattended runs hanging on a prompt | Each vendor can fix its own bug |
| Subagents ignoring permissions | Internal to each vendor |
| Plain-language prompts for non-coders | Only 2 clear complaints, and labs can add it |
| Repeated prompts | Vendors already ship auto modes and allowlists |
| Company-wide policy control | Complaints were vendor-specific, and it's too big for 2 weeks |

That is 14 rows because secrets protection was an extra on top of the 15.

## What I couldn't check
- **Issue pages:** GitHub blocked them here, so I read issue text through its search API, without the comments. For a few issues I read only part of the text.
- **Not covered:** Reddit, X and OpenAI's current docs site. Cursor's permissions page also failed to load.
- **Six-search rule:** both survivors met it, but not every rejected idea did. I stopped once three rival tools turned up.

<details>
<summary>Searches run for the two survivors (all 2026-12-29)</summary>

**Idea 1, web:**
- Agent Client Protocol conformance test suite permission request agents Zed
- ACP permission request doesn't show the actual command
- approval prompt fidelity "what you see is what you approve" arXiv
- ACP compatibility matrix rawInput
- open source tool verify ACP permission requests show exact command
- approval prompt shows empty command, can't see what I'm approving
- universal schema SDK permission requests normalized events

**Idea 1, GitHub:**
- acp agent conformance
- acp permission proxy
- consent integrity agent approval
- approval card exact command agent
- acp client test agents compatibility
- approval request normalizer coding agents

**Idea 2, web:**
- log who approved AI coding agent command, human vs auto-approved
- OpenTelemetry gen_ai authorization decision
- SOC 2 auditor evidence human approved AI coding agent
- arXiv agent records human approval audit log

**Idea 2, GitHub:**
- approval audit log claude code codex
- coding agent audit trail opentelemetry
- coding agent audit log normalize
- agent session audit who approved human auto

I also checked Claude, Gemini and Cursor changelogs or docs, and part of the Codex app-server README.

</details>
