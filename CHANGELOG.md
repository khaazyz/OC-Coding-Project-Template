# Changelog

## 3.1.1 – 2026-12-20

Behebt die offenen Korrekturen zu v3.1.0:

- **Backup:** `CHANGE.md` und `RELEASES.md` in `MEMORY_FILES` von `tools/backup.mjs` aufgenommen.
- **Versionsvalidierung:** `check-memory.mjs` prüft die gesamte Versionshistorie in `CHANGE.md`/`RELEASES.md` (SemVer, Duplikate, fehlende/widersprüchliche Einträge, Statuswerte, Top-Versionen, Release-Pflichtfelder); Widersprüche veröffentlichter Versionen = FAIL; `Unreleased`/`unpublished` akzeptiert.
- **App-Version:** optionale Frontmatter-Felder `app_version`, `versioning_scheme`, `last_release`, `release_channel`; Abgleich mit Release-Historie und `package.json`; Wizard-Block 4d ergänzt.
- **Unveröffentlichte Projekte:** `templates/CHANGE.md`/`templates/RELEASES.md` beginnen mit `[Unreleased]`/`Status: unpublished` statt 1.0.0; Beispielprojekt zeigt weiterhin 1.0.0/1.1.0.
- **Tests:** neue Regressionstests für Backup-Release-Dateien, Setup-Commit mit Release-Historie, Rollback, ungültige/widersprüchliche Versionen und unveröffentlichte Projekte.
- **Paketierung:** ZIPs ohne `.DS_Store`/`__MACOSX` geprüft; Vorlagenversion auf 3.1.1 erhöht.

## 3.1.0 – 2026-12-20

- **App-Versionsdokumentation:** Neue Pflichtdateien `CHANGE.md` (funktionale Änderungen/Bugfixes/Verbesserungen, Keep-a-Changelog) und `RELEASES.md` (technische Release-Historie mit Build, Tests, Deployment, Backup/Restore, Rollback, Freigabe).
- Templates, AGENTS/Memory-Doku, Wizard-Schritt 7/9, Linter (Pflichtdateien, Abschnitte, Versionskonsistenz), README und Beispielprojekt (1.0.0/1.1.0) ergänzt.
- Vorlagenversion auf 3.1.0 erhöht.

## 3.0.2 – 2026-12-19

Behebt die 15 Befunde aus dem v3.0.1-Review:

- `render-startcard.mjs`: Greenfield über `--project-agents <staging/AGENTS.md>`; `--existing` erhält individuelle Workspace-Inhalte beim Staging (Marker-Block-Ersetzung).
- `setup-commit.mjs`: Dry-Run mutiert weder Dateien noch Journal; Lock wird nur gelöscht, wenn er selbst erworben wurde; Commit verweigert das Überschreiben von Dateien ohne Backup-Abdeckung; Workspace-Startkarte erhält nach finaler Prüfung ebenfalls `setup_complete: true`.
- `check-memory.mjs`: prüft den tatsächlichen Inhalt des eingebetteten `CORE-RULES`-Blocks gegen Hash/Quelle (Manipulation wird erkannt); `**ID:**`-Metadaten der aktuellen Aufgabe werden nicht mehr als zusätzliche T-ID-Deklaration gezählt.
- `audit-runtime.mjs`: Wildcard/All-Allowlists und unbekannte Alias-/Plugin-Tools führen nicht mehr zu PASS; `agents.list`-Overrides werden erkannt; `--strict` behandelt auch WARN als Blocker.
- `backup.mjs`: `--pre-setup` meldet keinen Erfolg mehr, wenn vorhandene Pflichtdateien wegen Secret/Fehler übersprungen wurden.
- Beispielprojekt: doppelte T-001 in `TASKS.md`/`TASKS-ARCHIVE.md` bereinigt; `.DS_Store`/`__MACOSX` aus dem Paket entfernt.
- Tests: 12 neue Regressionstests (insgesamt 47); alle grün.
- Vorlagenversion auf 3.0.2 erhöht.

## 3.0.1 – 2026-12-19

Stabilitäts- und Sicherheitsupdate gemäß Review (v3.0.0):

- **Setup/Transaktion (SET-01 bis SET-07):** Workspace-Startkarte wird in `workspace/.openclaw-setup-workspace-staging/AGENTS.md` gerendert und gemeinsam mit dem Projekt-Staging validiert (`--workspace-files-dir`); neues `tools/setup-commit.mjs` mit Lock, Journal, atomarem Commit, finaler Validierung, `setup_complete` erst nach Prüfung, automatischem Rollback und Recovery unvollständiger Transaktionen; Greenfield Backup ohne Projekt-AGENTS.md (`--pre-setup`, `--backup-root`); Startkarten-Renderer mit Markern/Hash, Block-Ersetzung, Backup, Diff-/Force-Regel und Schutz bei Workspace=Projektpfad; Draft-/Auto-Modus-Regeln geschärft.
- **Sicherheit/Runtime-Audit (SEC-01 bis SEC-07):** Effektiver Sandbox-Modus (off/non-main/all/unbekannt → FAIL/WARN/PASS/UNVERIFIED), Agent-Overrides werden zusammengeführt, effektive Subagent-Tool-Policy (Write-/Shell-Tools) statt bloßer Listenexistenz, JSON5-Parser, Status UNVERIFIED und `--strict`-Freigabemodus; keine Konfigurationsänderungen ohne Zustimmung.
- **Linter/Schema (LIN-01 bis LIN-09):** Gemeinsames Modul `tools/lib/common.mjs` (Parser, Schema, Datum, Pfade, Secrets); YAML-Flow-/Block-Syntax wird abgelehnt; konfigurierter `research_report_dir` wird für Scan/Pfadprüfung genutzt; Startkarten-Kern wird über `core_sha256` gegen `CORE-RULES.md` geprüft; Pflichtabschnitte, SCRATCH.md, T-/B-/D-ID-Duplikate, optionale Felder, Platzhalter-/Secret-Regeln.
- **Backup (BAK-01 bis BAK-07):** Greenfield-fähig, Backup-Typ/erwartete/fehlende/übersprungene Dateien im Manifest, erzwungene Rechte 0700/0600, Manifest-Schema- und Pfadsicherheitsprüfung (keine Traversal/Symlinks), Rollback-Plan/-Apply mit `--yes`, konfigurierter Research-Pfad, Code-Backups via `--extra`.
- **Architektur (ARCH-01 bis ARCH-05):** `CORE-RULES.md` wird tatsächlich in die Startkarte generiert (Marker + Hash); Schreibsperre/Journal für konkurrierende Setups; Recovery-/Prioritätsregeln dokumentiert.
- **Learning/Subagenten (LEARN, SUB):** aktuelle Skill-Workshop-Konfigurationspfade versionsabhängig dokumentiert; Budget-/Isolationsregeln und offene Live-Tests ausgewiesen.
- **Workflow/Wartung (WF, MTN):** Risikoklassifizierung nach Kritikalität/Reversibilität; Statusübergänge/Testbelege; optionale Wartungszeitstempel (`last_learning_review`, `last_research_watch`), `openclaw_version`, `compatibility_checked_at`.
- **Tests/Paket (QA-01 bis QA-04):** 35 automatisierte Tests inkl. neuer P0/P1-Regressionsfälle (Staging, Greenfield-Backup/Rechte, Manifest-Sicherheit, Sandbox/Audit, Setup-Commit, Kernregel-Hash); `.DS_Store` aus dem Paket entfernt; Beispiel bleibt als vollständiges Gedächtnis erhalten.
- Vorlagenversion auf 3.0.1 erhöht.

## 3.0.0 – 2026-12-19

Umfassende Härtung und Modularisierung gemäß Review (v2.3.0):

- **Architektur/Regelbindung (A-01 bis A-04):** `CORE-RULES.md` als verbindlicher Betriebskern; Workspace-Startkarte bettet Kernregeln, ladereihenfolge, Pflichtverweis auf `MASTER-PROMPT.md` und Kontext-Recovery-Protokoll ein; `MASTER-PROMPT.md` zu kompaktem Core-Hub modularisiert; Details in `references/`; Startkarte per `tools/render-startcard.mjs` aus Projekt-Frontmatter generiert; Prüfskript kontrolliert Kernregeln/Projektkonsistenz.
- **Linter (V-01 bis V-11, G-01 bis G-04):** strikter YAML-Parser (Syntax/Duplikate/unbekannte Schlüssel), Schema/Typen, SemVer, echte Kalenderdaten inkl. Zukunftsdaten, Pfadidentität via Realpath, Mindestinhalt/Überschriften/Pflichtabschnitte, Platzhalter-Prüfung, Worker-/Readonly-/Timeout-Limits hart (FAIL), Secret-Scan über Projekt-, Workspace-, Scratch-, Draft- und Research-Dateien, Verifikationsdaten/Decision-IDs/T-IDs, Staging-Modus `--files-dir`; automatisierte Regressionstests `tests/run-tests.mjs`.
- **Setup (W-01 bis W-08):** Staging + Vorabvalidierung + atomarer Commit; strukturierter Draft mit Schema/Wiederaufnahme; Backup mit Manifest; Greenfield-Regeln; Auto-Modus nur explizit und mit Annahmen; BOOTSTRAP.md vor Löschung sichern; Konflikt-/Sonderfälle beibehalten.
- **Sicherungen (B-01 bis B-04):** `tools/backup.mjs` mit Manifest (SHA-256), Verify und Restore-Test; Secret-/Cache-Ausschluss; Ausgangssicherung; Rechte 0700/0600; BOOTSTRAP-Sicherung.
- **Sicherheit/Subagenten (S-01 bis S-07, SA-01 bis SA-03):** `references/SECURITY-HARDENING.md` für technische Durchsetzung (Sandbox, Subagent-Tool-Policy, Depth/Concurrency/Timeouts, Approval-Gates, Secret-Store, Netzwerk); `tools/audit-runtime.mjs` lesender Konfigurations-Audit; technische Durchsetzung klar von Policy-Text getrennt; Config-Änderungen nur mit Zustimmung.
- **OpenClaw-Punkte (P-01 bis P-04):** Template-Version/Konsistenzprüfung, Startkarten-Rendering, Workspace-/BOOTSTRAP-Prüfung, Skill-Dokumentationsregel erhalten.
- **Recherche (R-01 bis R-05):** Budgets/Suchprotokoll/Frische/Quellenabgleich in `references/RESEARCH.md` und `templates/RESEARCH-BRIEF.md`; Vertraulichkeits-/Qualitätsregeln; optionaler Markt-Scan als Automation dokumentiert.
- **Lernschleife (L-01 bis L-05):** Phase G, Memory-Lint/Learning-Review, Dedupe/Supersede, OpenClaw Skill Workshop, optionale Automation dokumentiert.
- **Effizienz/Automation (E-01 bis E-04, M-01/M-02):** modularer Kern statt Monolith, Token-Budget/Lesereihenfolge, Referenzen nur bei Bedarf; Automationshinweise in README/Security-Referenz.
- **Beispiel:** Beispielprojekt bleibt als Referenz; Testfixtures decken gültige/ungültige Fälle ab.
- Vorlagenversion auf 3.0.0 erhöht.

## 2.3.0 – 2026-12-19

- **Neuer MASTER-PROMPT-Abschnitt „15. Recherche und Marktanalyse“:** Tiefenstufen (Quick Scan / Research Brief / Deep Dive), Rechercheablauf, Quellen- und Evidenzregeln, Qualitätsgate, Ablage in `research/`, Marktanalyse-Bausteine (TAM/SAM/SOM, Wettbewerbsmatrix, Trends/Risiken), optionaler wiederkehrender Markt-Scan.
- **Neue Vorlage `templates/RESEARCH-BRIEF.md`:** strukturierte Berichtsvorlage inkl. Quellenverzeichnis, Annahmen/Status, Marktgröße, Wettbewerbsmatrix, Empfehlung/Konfidenz.
- **Frontmatter-Felder:** `research_enabled`, `research_default_depth`, `research_report_dir`, `research_language`, `research_watch_interval` (Standard: `true`, `brief`, `research`, `de`, `off`).
- **Wizard-Block 4c:** fragt Recherche-Unterstützung, Standardtiefe, Berichtsordner, Sprache, erlaubte Quellen und Markt-Scan-Intervall pro Projekt ab; Schritt 7/9 schreiben und validieren die Felder und legen den Berichtsordner an.
- **AGENTS.md-Template und Beispiel:** Abschnitt `## Recherche und Marktanalyse` ergänzt.
- **Prüfskript:** prüft die `research_*`-Felder und warnt bei fehlendem Berichtsordner.
- **README:** neuer Abschnitt „Recherche und Marktanalyse“ inkl. Hinweis zur `web_search`-Konfiguration und Subagenten-Nutzung.
- **MIGRATIONS.md:** 2.2.1 → 2.3.0 ergänzt; Vorlagenversion auf 2.3.0 erhöht.

## 2.2.1 – 2026-12-19

- **Onboarding vereinfacht:** Keine BOOTSTRAP-Ersetzung mehr. Die von OpenClaw angelegte Standard-`BOOTSTRAP.md` bleibt unverändert, wird nicht als Ritual ausgeführt und am Ende des Onboardings von `SETUP-WIZARD.md` (Schritt 9a) gelöscht.
- `templates/BOOTSTRAP.md` entfernt.
- `SETUP-WIZARD.md`, `MASTER-PROMPT.md`, `templates/workspace-AGENTS.md`, `README.md` und `MIGRATIONS.md` auf den einfacheren Ablauf umgestellt.
- Vorlagenversion auf 2.2.1 erhöht.

## 2.2.0 – 2026-12-19

- **Eigenes Onboarding via `templates/BOOTSTRAP.md`:** ersetzt das OpenClaw-Standardritual (Birth Sequence) in neuen Agenten-Workspaces; startet beim ersten Turn unseren Setup-Wizard inkl. optionaler Persona/Identität. Enthält optionalen Umgang mit OpenClaw-Empfehlungen und löscht sich nach erfolgreicher Einrichtung selbst (bei Abbruch bleibt sie für die Fortsetzung bestehen).
- **Persona/Identität im Wizard (Block 5):** Fragen um Vibe/Theme, Signatur-Emoji und optionalen Avatar erweitert; Persistenz über `openclaw agents set-identity` inkl. Erfolgsprüfung und Fallback bei unbekannter Agent-ID.
- **Onboarding-Abschluss (Schritt 9a):** `BOOTSTRAP.md` wird nach bestandener Validierung und `setup_complete: true` entfernt; bei Fehlern/Blockern bleibt sie erhalten. Abschlussbericht meldet Persona/Onboarding-Status.
- **Startkarte:** `templates/workspace-AGENTS.md` prüft `BOOTSTRAP.md` beim Sitzungsstart.
- **Prüfskript:** warnt, wenn `BOOTSTRAP.md` trotz `setup_complete: true` noch im Workspace liegt.
- **README:** Schritt 2b zum Ersetzen der Standard-`BOOTSTRAP.md`, aktualisierte Erste-Sitzung-Anleitung.
- **MIGRATIONS.md:** 2.1.0 → 2.2.0 ergänzt; Vorlagenversion auf 2.2.0 erhöht.

## 2.1.0 – 2026-12-19

- **Lernschleife (Hermes-artig):** Neuer Workflow-Schritt „Phase G – Lernen“ in `MASTER-PROMPT.md`: drei Reflexionsfragen nach jedem nicht-trivialen Auftrag, Ablage-Matrix, Evidenzpflicht, ausdrücklicher Vermerk „keine dauerhafte Lehre“.
- **Retrieval:** Phase A prüft „Bekannte Fallstricke“, relevante `DECISIONS.md`-Einträge und vorhandene gelernte Skills.
- **Learning-Review im Memory-Lint:** wöchentlich (bzw. gemäß Intervall); identifiziert fehlende/doppelte/widersprüchliche Lehren und schlägt Aufgaben/Skripte/Skills vor. Standardmodus `propose`: Vorschläge in `TASKS.md`, Änderungen an `AGENTS.md`/`DECISIONS.md` nur nach Bestätigung und Sicherung.
- **OpenClaw Self-Learning:** gelernte Skills über Skill Workshop bleiben standardmäßig nutzbar; neue/aktualisierte Skills werden in `AGENTS.md` unter `## Skills` dokumentiert. Kein neues Lern-Log; bestehende Dateien werden genutzt.
- **Frontmatter-Felder:** `learning_loop`, `learning_skill_mode`, `learning_review_mode`, `learning_review_interval` (Standard: `true`, `auto`, `propose`, `weekly`).
- **Wizard-Block 4b:** fragt Lernschleife, Skill-Learning-Modus, Review-Modus und Intervall pro Projekt ab; Schritt 7/9 schreiben/validieren die Felder.
- **Templates/Prüfskript:** `## Lernschleife` in `AGENTS.md`-Template und Beispiel; Definition of Done in `TASKS.md` um Lernschritt erweitert; `tools/check-memory.mjs` prüft die neuen Felder.
- `README.md` um Abschnitt „Lernschleife und OpenClaw Self-Learning“ ergänzt; `MIGRATIONS.md` um 2.0.0 → 2.1.0; Vorlagenversion auf 2.1.0 erhöht.

## 2.0.0 – 2026-12-19

- **Topologie (Punkt 1):** Empfehlung „ein Agent pro Projekt“ in MASTER-PROMPT, README, PROJECTS.md und Wizard; Multi-Projekt nur als bewusste Ausnahme.
- **Single Source of Truth + Startkarte (Punkt 2):** Workspace-`AGENTS.md` enthält nur noch die kompakte Startkarte (`templates/workspace-AGENTS.md`); `MASTER-PROMPT.md` und Wizard auf Startkarte, Lesereihenfolge und Sitzungsstart-Check (Pfad, `setup_complete`, `last_memory_lint`, `template_version`) umgestellt.
- **Prüfskript (Punkt 3):** `tools/check-memory.mjs` prüft Dateien, Frontmatter, Pfade, Subagenten-Invarianten, Geheimnis-Muster, Größen, „Zuletzt verifiziert“-Daten und optional die Workspace-Startkarte; Exit-Code 1 bei FAIL. Einsatz in Setup-Validierung und Memory-Lint.
- **Migrationspfad (Punkt 5):** `MIGRATIONS.md` mit Schritten von 1.0.0 bis 2.0.0; Wizard-Update-Modus nutzt die Migrationstabelle.
- **Setup und Projekt-Audit getrennt (Punkt 6):** Wizard legt `T-001` „Projekt-Audit“ als erste offene Aufgabe an; Audit wird erst nach dem Setup ausgeführt (Build/Test verifizieren, Architektur mit echten Pfaden füllen).
- **Aufwandsklassen und Risikoschwelle (Punkt 7):** trivial / normal / risikoreich inkl. konkreter Schwellen (>3 Dateien, >ca. 100 Zeilen, neue Abhängigkeit, Schema/API/Sicherheit/Infrastruktur, Deployment → Plan + Zustimmung + Sicherung).
- **Definition of Ready (Punkt 8):** bei größeren/vagen Aufträgen kurze Rückspiegelung von Ziel, Scope, Nicht-Zielen, Akzeptanzkriterien, betroffenen Bereichen/Risiken.
- **Checkpoint-Schema (Punkt 9):** festes Format Ziel, Erledigt, Offen, Nächster Schritt, Blocker, Berührte Dateien in MASTER-PROMPT und TASKS-Template.
- **Lessons-Learned-Loop (Punkt 14):** wiederkehrende Fehler/Stolpersteine in „Bekannte Fallstricke“ (`AGENTS.md`) oder als verworfene Alternativen (`DECISIONS.md`); Prüfung in der Wartungsroutine.
- **Arbeitsfläche (Punkt 15):** `SCRATCH.md` als temporäre Notizfläche (nicht dauerhaft, nach Aufgaben leeren, keine Geheimnisse); in Wizard/Template/Memory-Lint verankert.
- Vorlagenversion auf 2.0.0 erhöht; `templates/AGENTS.md`, `example/AGENTS.md` und Wizard auf die neue Struktur angepasst.

## 1.3.2 – 2026-12-19

- Dokumentationspflicht für Skills ergänzt: genutzte Skills werden im Abschlussbericht genannt, installierte Skills in `AGENTS.md` unter `## Skills` mit Datum, Quelle und Zweck eingetragen.
- `## Skills`-Abschnitt in AGENTS.md-Template und Beispiel; Definition of Done in TASKS.md erweitert.
- Keine weitergehende Skill-Policy oder Wizard-Fragen zu Skills (bewusst nicht aufgenommen).
- Vorlagenversion auf 1.3.2 erhöht.

## 1.3.1 – 2026-12-19

- README ergänzt: Anleitung zum Anlegen eines neuen Agenten in OpenClaw (`openclaw agents add`, Vorlage in den Workspace kopieren, optionale Identität/Bindings, erste Sitzung mit Bootstrap-Satz).
- Vorlagenversion auf 1.3.1 erhöht.

## 1.3.0 – 2026-12-19

- Neuer Abschnitt „Subagenten und Delegation“ in MASTER-PROMPT (Rollen, Regeln, Handoff, Orchestrierung, Timeouts).
- Feste Regeln: read-only als Standard; Subagenten schreiben nie die Projektgedächtnisdateien; max. Tiefe 1 (kein Nesting); max. 2 Write-Worker (bei `version_control: none` seriell max. 1); max. 2 read-only; gesamt max. 4.
- Rollenabhängige Timeouts: Scout/Reviewer 900 s, Worker 1800 s, Tester 1200 s; Override max. 3600 s.
- Wizard-Block 4a fragt Subagenten-Einstellungen pro Projekt ab; Frontmatter-Felder und Abschnitt `## Subagenten` im AGENTS.md-Template und Beispiel ergänzt.
- Validierung prüft Subagenten-Konfiguration und Seriell-Regel bei `version_control: none`.
- Vorlagenversion auf 1.3.0 erhöht.

## 1.2.0 – 2026-12-19

- Aufgaben-, Bug- und Entscheidungs-IDs mit Querverweisen in TASKS-/DECISIONS-/ARCHIVE-Templates und MASTER-PROMPT (Punkt 3).
- Abschnitt „Bekannte Fallstricke“ in AGENTS.md-Template, Abfrage im Wizard und Pflegeregel (Punkt 5).
- Kontext-Checkpoints während langer Aufgaben nach jedem größeren Meilenstein (Punkt 13).
- Konfigurierbare Dokumentationssprache: `docs_language` im Frontmatter, Wizard-Abfrage, Schreib- und Validierungsregel (Punkt 14).
- Referenzen in Block 2/4 und Schritt 7/9 ergänzt.
- Punkt 8 (Subagenten-Delegation) bewusst zurückgestellt, bis die Subagenten-Frage separat geklärt ist.
- Vorlagenversion auf 1.2.0 erhöht.

## 1.1.0 – 2026-12-19

- Sicherung vor der Einrichtung als Pflichtschritt vor dem ersten Schreiben: zeitgestempelte Sicherung von Workspace-/Agenten-Dateien und bestehenden Projektgedächtnisdateien, Rollback-Hinweis im Bericht (Punkt 7).
- Abschnitt „Konflikt- und Sonderfälle“ ergänzt: Workspace = Projektpfad, mehrere Unterprojekte, widersprüchliche Bestandsdoku, fehlende Rechte/Pfade, Prompt-Injection-Schutz, unvollständige Antworten, Blockerbehandlung (Punkt 12).
- Referenzen in Voranalyse, Trockenlauf, Schreiben und Validierung ergänzt.
- Vorlagenversion auf 1.1.0 erhöht.

## 1.0.0 – 2026-12-19

Erste Version der aufgeteilten Vorlage:

- Aufteilung in `MASTER-PROMPT.md` (dauerhaft) und `SETUP-WIZARD.md` (einmalig).
- Fertige Templates für AGENTS.md, PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, TASKS.md, DECISIONS.md, DEPLOYMENT.md und TASKS-ARCHIVE.md.
- Maschinenlesbarer YAML-Frontmatter-Kopf in AGENTS.md (Projekt, Pfad, Rollen, Befehle, Freigaben, Setup- und Wartungsstatus).
- Idempotente Einrichtung mit Setup-Marker, Draft-Zwischenstand und Wiederaufnahme.
- Verzweigte Frageblöcke nach Projekttyp, Ableitung aus vorhandenen Manifest-/Konfigurationsdateien, „Weiß nicht“-Option, Shortcuts und Fortschrittsanzeige.
- Trockenlauf mit Diff/Inhaltsvorschau vor dem Schreiben, danach Validierung inkl. Pflichtabschnitte, Pfade, geheimer Muster und Readiness-Report.
- Optionaler Persona-/Arbeitsstil-Block (getrennt vom Projektgedächtnis, nur mit Zustimmung).
- Betriebsmodus: Start-Lesereihenfolge mit Token-Budget, Definition of Done, Sitzungsende-Kontinuität.
- Wartungsroutine (Memory-Lint) mit „zuletzt verifiziert“, Archivierung und Stale-Prüfung.
- Vorlagenversionierung, Bootstrap-Satz, Multi-Projekt-Registry PROJECTS.md und kompaktes Beispiel.
