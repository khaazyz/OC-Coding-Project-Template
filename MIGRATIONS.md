# MIGRATIONS.md – Vorlagen-Updates für bestehende Projekte

Diese Datei beschreibt, wie ein bestehendes Projekt von einer Vorlagenversion auf die nächste kommt.

**Vorgehen bei jedem Update:**

1. Zeitgestempelte Sicherung der betroffenen Projekt- und Workspace-Dateien erstellen.
2. `template_version` in der Projekt-`AGENTS.md` mit der Zielversion vergleichen.
3. Die passenden Schritte unten abarbeiten; bestehende Inhalte erhalten und nur ergänzen/mergen.
4. `template_version` auf die Zielversion setzen.
5. `node tools/check-memory.mjs --project <projektpfad> --workspace <workspace>` ausführen und Fehler beheben.

---

## 1.0.0 → 1.1.0

- Einrichtungsprozess: Sicherung vor der ersten Schreibaktion, Konflikt-/Sonderfälle (nur Vorlagenverhalten, keine Projektdatei-Pflicht).
- Keine Pflichtänderung an Projektdokumenten.

## 1.1.0 → 1.2.0

- `AGENTS.md`-Frontmatter: `docs_language` ergänzen.
- `AGENTS.md`: Abschnitt „Bekannte Fallstricke“ ergänzen; Regel für IDs (`T-`, `B-`, `D-`) aufnehmen.
- `TASKS.md`: ID-Konvention, Aufgaben-/Bug-IDs und Querverweise ergänzen; Definition of Done um ID-/Skill-Punkte erweitern.
- `DECISIONS.md`: ADR-Regeln (`D-001`, `Betrifft`, `Abgelöst durch`, Status `superseded`) ergänzen.
- `TASKS-ARCHIVE.md`: Aufgaben-ID im Eintrag ergänzen.
- Kontext-Checkpoints in `MASTER-PROMPT.md` übernommen (kein Projektdokument nötig).

## 1.2.0 → 1.3.0

- `AGENTS.md`-Frontmatter ergänzen:
  `subagents_mode`, `subagent_max_workers`, `subagent_max_readonly`, `subagent_max_depth`, `subagent_timeout_scout_s`, `subagent_timeout_reviewer_s`, `subagent_timeout_worker_s`, `subagent_timeout_tester_s`, `subagent_timeout_max_s`.
- `AGENTS.md`: Abschnitt `## Subagenten` ergänzen.
- Bei `version_control: none`: `subagents_mode` read-only oder Write-Worker seriell (max. 1) setzen.
- `max_depth` = 1, kein Nesting.

## 1.3.0 → 1.3.1

- Nur README/Dokumentation (Agent-Anlage in OpenClaw). Keine Projektdatei-Änderung nötig.

## 1.3.1 → 1.3.2

- `AGENTS.md`: Abschnitt `## Skills` mit Tabelle (Skill, Quelle, Installiert am, Zweck) ergänzen.

## 1.3.2 → 2.0.0

- **Single Source of Truth:** Workspace-`AGENTS.md` auf die kompakte Startkarte gemäß `templates/workspace-AGENTS.md` umstellen. Ausführliche Projektregeln/Rollen aus Workspace-Dateien in die Projekt-`AGENTS.md` verschieben und im Workspace nur verweisen (nicht duplizieren). Bestehende Workspace-Anweisungen erhalten, Startkarte ergänzen.
- **Projekt-`AGENTS.md`:** Startregeln um Sitzungsstart-Check ergänzen (Pfad, `setup_complete`, `last_memory_lint`, `template_version`).
- **SCRATCH.md:** aus `templates/SCRATCH.md` als temporäre Arbeitsfläche anlegen.
- **TASKS.md:** Checkpoint-Format ergänzen; falls nicht vorhanden, `T-001` „Projekt-Audit“ als offene Aufgabe anlegen (Build-/Test-Befehle verifizieren, Architektur mit tatsächlichen Pfaden/Modulen füllen).
- **Prüfskript:** `tools/check-memory.mjs` aus dem neuen Paket übernehmen und ausführen; gemeldete FAIL-Punkte beheben, WARN-Punkte dokumentieren.
- **MASTER-PROMPT/SETUP-WIZARD:** auf 2.0.0 übernehmen (Aufwandsklassen, Definition of Ready, Checkpoint-Schema, Lessons-Learned-Loop, Scratch-Bereich, Projekt-Audit, ein Agent pro Projekt).
- `template_version` auf `2.0.0` setzen.

## 2.0.0 → 2.1.0

- `AGENTS.md`-Frontmatter ergänzen:
  `learning_loop: true`, `learning_skill_mode: "auto"`, `learning_review_mode: "propose"`, `learning_review_interval: "weekly"`.
- `AGENTS.md`: Abschnitt `## Lernschleife` ergänzen (Ablage-Matrix, Regeln, Verweis auf Phase G).
- `TASKS.md`: Definition of Done um den Lernschritt (Phase G) erweitern.
- `MASTER-PROMPT.md`/`SETUP-WIZARD.md` auf 2.1.0 übernehmen (Phase G, Retrieval in Phase A, Learning-Review im Memory-Lint, Wizard-Block 4b).
- `tools/check-memory.mjs` aktualisieren und ausführen; FAIL-Punkte beheben.
- `template_version` auf `2.1.0` setzen.

## 2.1.0 → 2.2.0

- **Neue Agenten/Workspaces:** Die von OpenClaw angelegte Standard-`BOOTSTRAP.md` kann unverändert bleiben; sie wird nicht ausgeführt und am Ende des Onboardings von `SETUP-WIZARD.md` gelöscht.
- **Bereits eingerichtete Agenten (`setup_complete: true`):** übrig gebliebene `BOOTSTRAP.md` im Workspace entfernen.
- `SETUP-WIZARD.md`/`README.md` auf 2.2.0 übernehmen: Persona-Block 5 um Theme/Emoji/Avatar und `openclaw agents set-identity` erweitert; Schritt 9a entfernt `BOOTSTRAP.md` nach erfolgreicher Validierung.
- `tools/check-memory.mjs` aktualisieren und ausführen.
- `template_version` auf `2.2.0` setzen.

## 2.2.0 → 2.2.1

- **Onboarding vereinfacht:** Falls in 2.2.0 die Standard-`BOOTSTRAP.md` durch `templates/BOOTSTRAP.md` ersetzt wurde, die eigene Datei entfernen; die Standard-`BOOTSTRAP.md` kann unverändert belassen oder (wenn das Onboarding bereits abgeschlossen ist) gelöscht werden. `templates/BOOTSTRAP.md` entfällt.
- `SETUP-WIZARD.md`/`MASTER-PROMPT.md`/`templates/workspace-AGENTS.md`/`README.md` auf 2.2.1 übernehmen: Standard-`BOOTSTRAP.md` wird ignoriert und nach erfolgreichem Setup gelöscht.
- `template_version` auf `2.2.1` setzen.

## 2.2.1 → 2.3.0

- `AGENTS.md`-Frontmatter ergänzen:
  `research_enabled: true`, `research_default_depth: "brief"`, `research_report_dir: "research"`, `research_language: "de"`, `research_watch_interval: "off"`.
- `AGENTS.md`: Abschnitt `## Recherche und Marktanalyse` ergänzen; Berichtsordner (Standard `research/`) anlegen.
- `templates/RESEARCH-BRIEF.md` aus dem Paket übernehmen.
- `MASTER-PROMPT.md`/`SETUP-WIZARD.md` auf 2.3.0 übernehmen (Abschnitt „Recherche und Marktanalyse“, Wizard-Block 4c).
- `tools/check-memory.mjs` aktualisieren und ausführen; FAIL-Punkte beheben.
- `template_version` auf `2.3.0` setzen.

## 2.3.0 → 3.0.0

- **Modularisierung:** `CORE-RULES.md`, `references/` (WORKFLOW, INFRASTRUCTURE-SECURITY, MEMORY-OPERATIONS, SUBAGENTS, LEARNING, RESEARCH, SECURITY-HARDENING) übernehmen; `MASTER-PROMPT.md` ist jetzt kompakter Core-Hub.
- **Startkarte/Betriebskern:** Workspace-`AGENTS.md` mit `CORE-RULES`-Kern, Ladereihenfolge, Recovery-Protokoll und Sitzungsstart-Check neu rendern (`node tools/render-startcard.mjs --project <projektpfad> --workspace <workspace> --force`).
- **Linter:** `tools/check-memory.mjs` durch strikte Version ersetzen (YAML, Schema, SemVer, Datum, Pfadidentität, Limits, Secrets, Staging `--files-dir`); `node tools/check-memory.mjs --project <projektpfad> --workspace <workspace>` ausführen und FAIL beheben.
- **Sicherung/Setup:** `tools/backup.mjs` nutzen (Manifest, Verify, Restore-Test); Wizard-Schritte für Staging/atomaren Commit und BOOTSTRAP-Sicherung übernehmen; `tools/render-startcard.mjs` und `tools/audit-runtime.mjs` aus dem Paket übernehmen.
- **Tests:** `tests/run-tests.mjs` übernehmen und ausführen.
- **Projektdateien:** Abschnitt „Startregeln“ in Projekt-`AGENTS.md` ggf. um Startkarten-/Recovery-Hinweis ergänzen; keine weiteren Felder nötig.
- `template_version` auf `3.0.0` setzen.

## 3.0.0 → 3.0.1

- Tools aktualisieren: `tools/check-memory.mjs`, `tools/backup.mjs`, `tools/audit-runtime.mjs`, `tools/render-startcard.mjs`, neu `tools/setup-commit.mjs` und `tools/lib/common.mjs`; `tests/run-tests.mjs` übernehmen/ausführen.
- Startkarte neu rendern (`node tools/render-startcard.mjs --project <projektpfad> --workspace <workspace> --force`); sie enthält nun den generierten `CORE-RULES`-Block mit `core_sha256`.
- Optional neue Frontmatter-Felder in `AGENTS.md` ergänzen: `openclaw_version`, `compatibility_checked_at`, `last_learning_review`, `last_research_watch`.
- `SCRATCH.md` anlegen, falls noch nicht vorhanden (wird vom Linter erwartet).
- Wizard/Doku aus dem Paket übernehmen; `template_version` auf `3.0.1` setzen.
- `node tools/check-memory.mjs --project <projektpfad> --workspace <workspace>` und `node tools/audit-runtime.mjs --agent <agent-id>` ausführen; FAIL beheben, UNVERIFIED/WARN bewerten.

## 3.0.1 → 3.0.2

- Tools aus dem Paket übernehmen: `render-startcard.mjs` (Greenfield `--project-agents`, `--existing`), `setup-commit.mjs` (Dry-Run/Lock/Backup-Abdeckung/Workspace-Status), `check-memory.mjs` (Kernblock-Inhalt, ID-Metadaten), `audit-runtime.mjs` (Wildcards, `agents.list`, `--strict`), `backup.mjs` (`--pre-setup`-Fehlerfälle) und `tests/run-tests.mjs`.
- `template_version` auf `3.0.2` setzen; Startkarte ggf. neu rendern.
- `node tests/run-tests.mjs` und `node tools/check-memory.mjs --project <projektpfad> --workspace <workspace>` ausführen.

## 3.0.2 → 3.1.0

- Neue Projektgedächtnisdateien aus `templates/CHANGE.md` und `templates/RELEASES.md` im Projektordner anlegen (bestehende Inhalte nicht überschreiben; bestehende App-Historie ggf. übertragen).
- `AGENTS.md` Projektgedächtnis-Liste und Release-Regel ergänzen; `SETUP-WIZARD.md`/`README.md`/`tools/check-memory.mjs` auf 3.1.0 übernehmen.
- `example/` regenerieren; `template_version` auf `3.1.0` setzen.
- `node tests/run-tests.mjs` und `node tools/check-memory.mjs --project <projektpfad> --workspace <workspace>` ausführen.

## 3.1.0 → 3.1.1

- Neue Templates `CHANGE.md`/`RELEASES.md` mit `Unreleased`/`unpublished` statt 1.0.0 verwenden; bestehende Release-Historie nicht überschreiben.
- Optionale Frontmatter-Felder ergänzen: `app_version`, `versioning_scheme`, `last_release`, `release_channel`; mit `CHANGE.md`/`RELEASES.md` und ggf. `package.json` abgleichen.
- `tools/backup.mjs` und `tools/check-memory.mjs` auf 3.1.1 übernehmen (Release-Dateien im Backup, vollständige Versionshistorien-Prüfung).
- `SETUP-WIZARD.md`/`README.md`/`references/` aktualisieren; `template_version` auf `3.1.1` setzen.
- `node tests/run-tests.mjs` ausführen.
