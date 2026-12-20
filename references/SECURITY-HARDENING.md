---
template: openclaw-project-agent
template_version: 3.1.1
---
# SECURITY-HARDENING – Technical Enforcement of Security Rules

The rules in `CORE-RULES.md`/`references/INFRASTRUCTURE-SECURITY.md` are only text in the template. Without OpenClaw tool policies, sandbox, and approval gates an agent can violate them. This file describes technical hardening. **Change global OpenClaw configuration only after explicit consent**; inspect first (`openclaw config get`), change minimally, back up config, verify with `openclaw audit/doctor`.

## 1. Development System and Host Access (S-01)

- Restrict exec/SSH access to the development system; no unauthorized hosts in SSH config/keys.
- If OpenClaw sandbox is available: enable `agents.defaults.sandbox` for agents and limit workspace/network.
- Address test systems only via defined, documented commands/SSH targets; no source write access there.

## 2. Technically Restrict Subagents (S-02, S-04, SA-01, SA-02)

- `agents.defaults.subagents.maxSpawnDepth: 1` (no nesting).
- `agents.defaults.subagents.maxChildrenPerAgent` aligned with max 4 active subagents (e.g. 4).
- `agents.defaults.subagents.maxConcurrent` aligned with max 2 workers.
- `agents.defaults.subagents.runTimeoutSeconds` as upper bound (e.g. 3600); per-spawn role timeouts.
- For read-only roles restrict tool policy (e.g. `tools.subagents.tools.deny: ["write", "edit", "apply_patch"]` or allowlist read/search/review only). Write workers only in separate workspaces/worktrees or with disjoint write scope.
- Subagents have no `message`/`sessions_send`/`gateway`; project memory write rights remain with the main agent. If a write tool remains available to subagents, the main agent must verify results.
- Configure subagent tool policy via `tools.subagents.tools.allow/deny` (deny wins).

## 3. Deployment and Approval Gates (S-03)

- Do not expose production deploy/restart commands as unrestricted agent exec commands; use OpenClaw approvals/policy if available or allow deploy scripts only with explicit confirmation.
- `approval_required: true` in project frontmatter; wizard asks per project.
- No production credentials in agent workspace; deploy via dedicated scripts/CI with manual approval.

## 4. Secrets and Backups (S-05, B-01, B-02)

- No secrets in .md files; secrets only in environment variables/secret store. Never include `.env*`, `*.pem`, `*.key`, `id_rsa*` in backups (exclude list in `tools/backup.mjs`).
- `tools/backup.mjs` creates a manifest with SHA-256 and verifies with restore test; secret scan before every backup.
- Back up workspace/project files before setup changes (`W-04/W-05`).

## 5. Network and Public Research (S-06)

- If proxy/domain allowlist is available in OpenClaw: enable it; otherwise document network access and check search queries for confidential internals.
- No confidential project internals in web search queries; no uploads/POSTs without approval; browser without login data only.

## 6. Configuration Audit (S-07)

`node tools/audit-runtime.mjs --agent <agent-id>` checks typical hardening points read-only (sandbox, subagent limits, tool policy, workspace, secret hints) and prints an OK/WARN/FAIL/UNVERIFIED checklist. The agent changes OpenClaw configuration **only after consent**; output serves as evidence.

## 7. Automations (M-01, L-03)

Memory lint/learning review/market scan can run as OpenClaw automation. Rules:

- Automation may only read/check/propose; no automatic project-file changes without approval.
- No secrets in automation prompts.
- Setup only with consent; check `openclaw automations list --all` first and preserve existing jobs.
- Prompt example in `README.md` (Automations section).
