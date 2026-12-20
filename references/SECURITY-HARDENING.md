---
template: openclaw-project-agent
template_version: 3.1.1
---
# SECURITY-HARDENING – Technische Durchsetzung der Sicherheitsregeln

Die Regeln in `CORE-RULES.md`/`references/INFRASTRUCTURE-SECURITY.md` sind im Template nur Text. Ohne OpenClaw-Tool-Policies, Sandbox und Approval-Gates kann ein Agent sie verletzen. Diese Datei beschreibt die technische Härtung. **Änderungen an der globalen OpenClaw-Konfiguration nur nach ausdrücklicher Zustimmung**; zuerst lesen (`openclaw config get`), dann minimal ändern, Backup der Config, `openclaw audit/doctor` prüfen.

## 1. Entwicklungssystem und Host-Zugriff (S-01)

- Exec-/SSH-Zugänge auf das Entwicklungssystem beschränken; keine unautorisierten Hosts in SSH-Config/Keys.
- Falls OpenClaw-Sandbox verfügbar: `agents.defaults.sandbox` für Agenten aktivieren und Workspace/Netzwerk einschränken.
- Testsysteme nur über definierte, dokumentierte Befehle/SSH-Ziele ansprechen; keine Quellcode-Schreibrechte dort.

## 2. Subagenten technisch begrenzen (S-02, S-04, SA-01, SA-02)

- `agents.defaults.subagents.maxSpawnDepth: 1` (kein Nesting).
- `agents.defaults.subagents.maxChildrenPerAgent` passend zu max. 4 aktiven Subagenten setzen (z. B. 4).
- `agents.defaults.subagents.maxConcurrent` passend zu max. 2 Workern setzen.
- `agents.defaults.subagents.runTimeoutSeconds` als Obergrenze (z. B. 3600) setzen; pro Spawn rollenabhängige Timeouts.
- Für read-only-Rollen Tool-Policy einschränken (z. B. `tools.subagents.tools.deny: ["write", "edit", "apply_patch"]` bzw. Allowlist nur Lesen/Suchen/Review). Write-Worker nur in eigenen Workspaces/Worktrees oder mit disjunktem Write-Scope.
- Subagenten haben kein `message`/`sessions_send`/`gateway`; Projektgedächtnis-Schreibrechte bleiben beim Hauptagenten. Falls ein Schreibtool in Subagenten bleibt, muss der Hauptagent die Ergebnisse prüfen.
- Subagent-Tool-Policy über `tools.subagents.tools.allow/deny` konfigurieren (deny gewinnt).

## 3. Deploy- und Freigabe-Gates (S-03)

- Produktive Deploy-/Restart-Kommandos nicht als freie Exec-Befehle für den Agenten; falls möglich Exec-Approvals/Policy nutzen (OpenClaw `approvals` / Tool-Policy) oder Deploy-Skripte nur mit expliziter Bestätigung zulassen.
- `approval_required: true` im Projekt-Frontmatter; Wizard fragt pro Projekt.
- Keine Produktionszugangsdaten im Agenten-Workspace; Deployment über dedizierte Skripte/CI mit manueller Freigabe.

## 4. Geheimnisse und Backups (S-05, B-01, B-02)

- Keine Secrets in .md-Dateien; Secrets nur in Umgebungsvariablen/Secret-Store. `.env*`, `*.pem`, `*.key`, `id_rsa*` nie in Backups aufnehmen (Exclude-Liste in `tools/backup.mjs`).
- `tools/backup.mjs` erstellt Manifest mit SHA-256 und prüft beim Restore-Test; vor jedem Backup Secret-Scan.
- Vor Setup-Änderungen Backup der Workspace-/Projektdateien (`W-04/W-05`).

## 5. Netzwerk und öffentliche Recherche (S-06)

- Falls Proxy/Domain-Allowlist in OpenClaw verfügbar: aktivieren; sonst Netzwerkzugriff dokumentieren und Suchanfragen auf vertrauliche Interna prüfen.
- Keine vertraulichen Projektinterna in Web-Suchanfragen; keine Uploads/POSTs ohne Freigabe; Browser nur ohne Login-Daten nutzen.

## 6. Konfigurations-Audit (S-07)

`node tools/audit-runtime.mjs --agent <agent-id>` prüft lesend typische Härtungspunkte (Sandbox, Subagenten-Grenzen, Tool-Policy, Workspace, Secrets-Hinweise) und gibt eine Checkliste mit OK/WARN/FAIL aus. Änderungen an der OpenClaw-Konfiguration macht der Agent **nur nach Zustimmung**; die Ausgabe dient als Nachweis.

## 7. Automations (M-01, L-03)

Memory-Lint/Learning-Review/Markt-Scan können als OpenClaw-Automation laufen. Regeln:

- Automation nur lesen/prüfen/vorschlagen lassen; keine automatischen Projektdatei-Änderungen ohne Freigabe.
- Keine Secrets in Automation-Prompts.
- Einrichtung nur mit Zustimmung; `openclaw automations list --all` vorher prüfen und bestehende Jobs erhalten.
- Prompt-Beispiel in `README.md` (Abschnitt Automations).
