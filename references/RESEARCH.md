---
template: openclaw-project-agent
template_version: 3.1.1
---
# RESEARCH – Research and Market Analysis

## 1. Depth Levels, Budgets, and Stopping

- **Quick Scan:** approx. 10–20 min, 3–6 sources, brief assessment.
- **Research Brief:** approx. 30–90 min, 6–15 sources, structured report.
- **Deep Dive / Decision Memo:** approx. 2–8 h, 15–40 sources, market analysis/scenarios with recommendation.

Every task has a clear question, time/source budget, and stopping condition ("enough evidence for the decision"). For vague questions apply Definition of Ready. Budgets are guidelines and are documented in the report.

## 2. Procedure

1. **Clarify question and decision:** Which decision should be supported? Scope (market, region, period, currency, segments, competitors), depth, deliverable.
2. **Research plan:** sub-questions, search terms, source types (prefer primary sources), subagent use (read-only scouts).
3. **Collect:** `web_search`, `web_fetch`, browser automation, or local files. Record every source with title, URL, date, publisher, access date, type (primary/secondary) in the source list. Never invent sources. If a tool is unavailable (e.g. `web_search` not configured), report it and use known URLs/`web_fetch` or ask.
4. **Evaluate:** support key claims with two independent sources where possible. Separate facts, estimates, assumptions, opinions. State numbers with year, unit, currency, and method. Document "not found" instead of guessing.
5. **Synthesize:** report per `templates/RESEARCH-BRIEF.md` (executive summary, methodology, findings, market/competition, trends/risks, open questions, source list). Optional TAM/SAM/SOM top-down and bottom-up with assumptions and ranges; competitor matrix; frameworks (Porter, PESTLE, SWOT) only if they sharpen the decision.
6. **Quality gate:** before using in a decision check sources, dates, counter-evidence, and assumptions. Use reviewer subagent (read-only) if needed. State recommendation with confidence and "What would change the recommendation?".
7. **Storage:** report under `research/YYYY-MM-DD-<topic>.md` (or `research_report_dir`). Durable conclusions → `DECISIONS.md` with D-ID; open questions/assumptions → `TASKS.md`; ephemeral → `SCRATCH.md`. Do not copy raw pages into project memory.

## 3. Binding Rules

- Never put confidential project internals into public search queries or external services (check queries for secrets/internals before sending); use public/allowed sources only. Respect robots.txt, ToS, copyright.
- Cite sources numbered in the report ([S1], [S2] …) and resolvable in the source list; check access and publication dates; mark outdated sources.
- Claims without a source are assumptions and must be marked as such.
- Subagents (Scouts/Reviewers) are read-only and do not write project memory; they deliver evidence and suggestions.
- Report language per `research_language`; default depth per `research_default_depth`.

## 4. Market Analysis Quality

- Assumptions explicit, traceable, with sensitivity (which assumption changes the recommendation?).
- Competitor matrix with direct/indirect providers, segments, pricing/business models, strengths/weaknesses, latest signals, sources.
- Never fake precision; state ranges and confidence.
- Record contradictions between sources explicitly in "Open Questions and Contradictions".

## 5. Recurring Market Scan (Optional)

With `research_watch_interval` (off|daily|weekly|monthly): re-check saved queries/sources, record changes as diff report, suggest tasks with T-ID in `TASKS.md`; no automatic decisions or changes to `DECISIONS.md`. Set up as OpenClaw automation only with consent. Record state/last run in `TASKS.md`.
