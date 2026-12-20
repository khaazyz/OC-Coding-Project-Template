# DECISIONS.md – Notizbuch-CLI

## D-001 – TypeScript statt JavaScript

- **Datum:** 2026-01-15
- **Status:** accepted
- **Betrifft:** T-001
- **Abgelöst durch:** –
- **Kontext / Fragestellung:** Typsicherheit für CLI und Store.
- **Entscheidung:** TypeScript mit strikter Konfiguration.
- **Begründung:** Weniger Laufzeitfehler, bessere Wartbarkeit.
- **Auswirkungen:** Build-Schritt erforderlich.
- **Verworfene Alternativen:** JavaScript ohne Typprüfung.
