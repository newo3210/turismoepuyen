---
description: Development rules for Turismo Epuyén. Applicable to all AI agents.
alwaysApply: true
---

## 1. Core Principles

- **Small tasks, one at a time**: Work in baby steps. Prefer focused diffs over large rewrites.
- **Spec-first for new product work**: Features that add auth, APIs, or a provider portal go through `/director` + OpenSpec before production code.
- **Honesty over fantasy**: Do not invent frameworks, layers, or services that do not exist in this repo. Document gaps; open a change to introduce them.
- **Static-first until portal lands**: Today the public site is a static mirror. Do not break FTP/GitHub Pages deploy of `mirror/`.
- **Clear naming**: Descriptive names for scripts, JSON fields, and future API contracts.
- **Question assumptions**: Tourism Dirección and prestadores are stakeholders; confirm content ownership before automating edits.

## 2. Language Standards

- **English** for code identifiers, OpenSpec artifacts, `ARCHITECTURE_SDD.md`, commit messages, schemas, and technical docs under `docs/` / `openspec/`.
- **Spanish** for `STUDENT_DECISION_LOG.md`, README changelog entries (`mariano:`), `PEDIDOS-DIRECCION.md`, and user-facing chat when the user writes in Spanish.
- Public site copy stays in Spanish (visitor UX).

## 3. Specific standards

- [Frontend Standards](./frontend-standards.md) — static HTML/CSS/JS and directory UI
- [Backend Standards](./backend-standards.md) — **future** API/auth/storage (not implemented yet)
- [Documentation Standards](./documentation-standards.md)
- [OpenSpec Tasks Mandatory Steps](./openspec-tasks-mandatory-steps.md)

## 4. Project Skills

- Canonical skills live in `ai-specs/skills`.
- Cursor mirrors under `.cursor/skills` (Windows often uses **copy-fallback**; re-sync after skill updates).
- Entry point for features: **`/director`** / skill `project-director`.
- Assisted OpenSpec: no global `openspec` CLI required; agents write `openspec/changes/` directly.

## 5. Stack summary (as of archaeology 2026-11-27)

| Area | Reality |
|---|---|
| Public site | Static HTML/CSS/JS under `mirror/` (WordPress/Elementor snapshot + local patches) |
| Local preview | `serve.py` (Python `ThreadingHTTPServer` on `127.0.0.1:8080`, rewrites absolute origins) |
| Directories | Client-side: `mirror/assets/directorio.js` + JSON in `mirror/data/*.json` |
| Content pipelines | Python scripts in `scripts/` (Drive import, geo, Instagram, page patches) |
| Deploy | Upload `mirror/` via FTP / host document root; preview via GitHub Pages Actions |
| Auth / DB / API | **None** in this repo today |
| Tests | **No** automated test suite |

## 6. Symlink Integrity

- Prefer symlinks from `.cursor/` / `.claude/` → `ai-specs/`.
- On Windows, **copy-fallback** is acceptable; report it and re-copy when canonical skills change.

## 7. Mandatory OpenSpec updates after apply

If requirements change after apply and before archive: update OpenSpec artifacts first, then code. No silent code-only fixes in that window.

## 8. Project Director Entry Point

- Use `/director` for new features (e.g. prestador portal, login, coupons).
- Human gates: plan approval, verify + acceptance, explicit OK before archive.
- Archive requires updated root `ARCHITECTURE_SDD.md` and `STUDENT_DECISION_LOG.md`.

## 9. Clean Architecture — Conceptual Layer Mapping

Map each OpenSpec change to conceptual layers; put **concrete paths in that change's `design.md`**.

| Conceptual layer | Current paths in this repo | Notes |
|---|---|---|
| **Presentation** | `mirror/**/*.html`, `mirror/assets/*.js` (UI), GitHub Pages | Thin browser UI; no server auth |
| **Application / services** | Mostly absent; filter/render logic lives inside `directorio.js` | Future portal business rules must not stay in HTML |
| **Infrastructure** | `mirror/data/*.json`, `scripts/*`, `serve.py`, `.github/workflows/*` | File I/O, scrapers, static hosting |
| **Contracts** | Informal JSON shapes in `mirror/data/` (`id`, `name`, `categories`, phones, geo) | Future: Zod/OpenAPI at API boundaries |

When introducing a provider portal, split explicitly: portal UI → API routes → domain services → repositories (DB/blob) → schemas.

## 10. Root documentation gate

- `ARCHITECTURE_SDD.md` (English) — technical contract
- `STUDENT_DECISION_LOG.md` (Spanish) — decisions and oral-defense narrative
- README changelog under `## Log de cambios` with `mariano: YYYY-MM-DD — …`
