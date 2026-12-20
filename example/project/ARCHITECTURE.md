# ARCHITECTURE.md – Notebook CLI

## Application Structure
CLI → command parser → note store → file system.

## Key Software Modules
- `src/cli.ts` – command-line entry point
- `src/store.ts` – note storage

## Data Structures
- `Note` with ID, title, body, timestamp

## APIs and Interfaces
- Local CLI commands

## External Dependencies
- Node.js standard library

## Critical Functions and Dependencies
- Write access to local note files.

_Last updated: 2026-01-15_
