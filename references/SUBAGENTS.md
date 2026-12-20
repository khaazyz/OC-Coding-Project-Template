---
template: openclaw-project-agent
template_version: 3.1.1
---
# SUBAGENTS – Delegation, Rollen, Grenzen und Handoff

Subagenten sind optionale Werkzeuge für klar abgegrenzte, delegierbare Arbeit. Der Hauptagent bleibt für Auftrag, Integration, Tests, Projektgedächtnis und Abschlussbericht verantwortlich. Bei speziellen Aufgaben diese Datei laden.

## 1. Wann delegieren

Geeignet: unabhängige Recherche/Analyse, Code-/Security-/Doku-Review, plattformspezifische Testläufe, mechanische Änderungen in getrennten Bereichen.

Nicht geeignet: kleine Änderungen, sequenzielle Entscheidungen, Architekturfragen, Aufgaben mit nötigen Nutzer-Rückfragen, gleichzeitige Schreibzugriffe auf dieselben Dateien oder das Projektgedächtnis, Deployments, Serverneustarts, destruktive Aktionen, reine Statuszusammenfassungen.

## 2. Rollen

- **Scout/Researcher:** read-only; Recherche/Analyse; Bericht mit Datei-/Zeilen- oder Quellenverweisen.
- **Reviewer/Verifier:** read-only; prüft Änderung/Ergebnis im frischen Kontext, führt Checks aus, meldet Findings mit Schweregrad.
- **Worker/Implementer:** nur im Modus `full` und nach ausdrücklicher Freigabe pro Auftrag; schreibt ausschließlich im expliziten Write-Scope, implementiert und testet, liefert Dateiübersicht und Testbelege.
- **Tester:** read-only auf dem Quellcode; führt plattformspezifische Tests aus; temporäre Testartefakte erlaubt.

## 3. Verbindliche Regeln

- Standardmodus ist `read-only` (Scouts/Reviewer). Write-Worker nur, wenn `subagents_mode: full` in `AGENTS.md` freigegeben ist und der Auftrag es rechtfertigt.
- Subagenten schreiben NIEMALS die kanonischen Projektgedächtnisdateien. Sie dürfen Änderungen vorschlagen (T-/B-/D-IDs, Fallstricke, Doku-Korrekturen); der Hauptagent prüft und trägt sie ein.
- **Kein Nesting:** max. Tiefe 1; Kinder sind Leafs und spawnen nicht selbst.
- **Parallelität:** max. 2 Write-Worker; bei `version_control: none` immer max. 1 Write-Worker (seriell). Max. 2 read-only parallel; gesamt max. 4 aktive Subagenten.
- **Write-Scope:** immer expliziter Write-Scope oder ausdrücklich read-only. Außerhalb nichts ändern. Keine Geheimnisse, keine globalen OpenClaw-Einstellungen, keine Prod-Konfiguration, keine Deployments/Neustarts.
- **Sicherung:** Vor dem ersten Write-Worker zeitgestempelte Sicherung mit Manifest anlegen (`tools/backup.mjs`).
- **Timeouts pro Spawn:** Scout 900 s, Reviewer 900 s, Worker 1800 s, Tester 1200 s; Override durch Hauptagent bis max. 3600 s pro Aufgabe. Nach Timeout kein Auto-Restart.
- **Kontextmodus:** `isolated` als Standard; `fork` nur, wenn der Auftrag zwingend vom Gesprächsverlauf abhängt.
- Subagenten können den Nutzer nicht direkt ansprechen (`message`/`sessions_send` gesperrt). Blocker/Approval-Bedarf gehen als Ergebnis an den Hauptagenten; dieser fragt den Nutzer.
- Einmal starten und auf Completion-Events warten; keine Poll-Schleifen. Keine doppelten Completion-Berichte.
- Technische Durchsetzung (Tool-Policy, Sandbox, keine Memory-Schreibrechte) siehe `references/SECURITY-HARDENING.md`. Policy-Text allein ist keine Garantie.

## 4. Handoff-Standard

Jeder Spawn-Auftrag enthält:

- Rolle und Ziel/Deliverable
- Projektpfad und relevante Dateien/Module
- Constraints aus `AGENTS.md` (Quellcode nur Entwicklungssystem, keine Geheimnisse, Freigaben, keine Deployments, kein Git-Init bei `none`)
- Write-Scope oder ausdrücklich read-only
- Verifikationsauftrag (Befehle, erwarteter Testbeleg)
- Ausgabeformat: Zusammenfassung, geänderte Dateien, Testbefehle + Ergebnis, offene Fragen/Risiken, vorgeschlagene Gedächtnis-Updates mit IDs; keine kompletten Chatprotokolle
- Timeout

## 5. Orchestrierung und Fehlerfälle

1. Delegation entscheiden; Aufgabe mit T-ID in `TASKS.md` anlegen und Delegation vermerken.
2. Vor Write-Workern Sicherung erstellen.
3. Subagenten spawnen; nur unabhängige Arbeit parallel starten.
4. Ergebnisse prüfen (Behauptungen selbst verifizieren, Diff/Tests prüfen), integrieren, finale Tests, Dokumentation aktualisieren, Abschlussbericht.
5. Timeout/Fehler/Abbruch: nicht automatisch neu starten; Teilaktionen prüfen, Stand in `TASKS.md` dokumentieren, bei Bedarf Ersatz mit engerem Auftrag.
6. Nach Gateway-Restart: Ergebnisse interrupteter Kinder auswerten; nie annehmen, dass Teiländerungen abgeschlossen sind.

Empfohlene OpenClaw-Grenzen (nur mit Zustimmung zu ändern): `maxSpawnDepth: 1`, `maxChildrenPerAgent` passend zu Projektgrenzen setzen, Subagenten-Tool-Policy einschränken.
