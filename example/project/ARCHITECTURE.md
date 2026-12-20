# ARCHITECTURE.md – Notizbuch-CLI

## Aufbau der Anwendung
CLI → Befehlsparser → Notizspeicher → Dateisystem.

## Wichtige Softwaremodule
- `src/cli.ts` – Kommandozeilen-Einstieg
- `src/store.ts` – Notizspeicherung

## Datenstrukturen
- `Note` mit ID, Titel, Body, Timestamp

## APIs und Schnittstellen
- Lokale CLI-Befehle

## Externe Abhängigkeiten
- Node.js Standardbibliothek

## Kritische Funktionen und Abhängigkeiten
- Schreibzugriff auf lokale Notizdateien.

_Stand: 2026-01-15_
