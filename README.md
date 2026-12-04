# Sankalp

**Be Better Than Yesterday.** Sankalp is an offline-first personal and professional planning PWA for turning intentions into consistent execution.

## Local development

```bash
npm install
npm run dev
```

Open the printed local URL in a browser. For a production-like check use `npm run build` followed by `npm run preview`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run TypeScript checks |
| `npm test` | Run Vitest unit/component tests |
| `npm run test:e2e` | Run Playwright smoke tests |

## Current scope

The app includes the visual shell, splash screen, five-tab navigation, responsive layout, safe-area handling, PWA manifest/service worker generation, Dexie-backed categories/tasks/history/goals/task-day records/reflections, quick-add planning, task progress actions, search/filtering, local category management, hierarchical goal planning, milestones, task-linked progress, numeric targets, optional sample goals, a live data-driven dashboard, Recharts reports, supportive self-reflection, and offline CSV/XLSX exports. No authentication, backend, cloud database, or paid service is used.

## Architecture

## Local production check

The production PWA is generated locally and is not deployed by this project. Run `npm run build` and then `npm run preview`. The generated manifest, service worker, Lavender Bliss metadata, icons, and precache assets are in `dist/`. On a compatible browser, use its install command; on iPhone Safari, use Share → Add to Home Screen. Physical iPhone installation and Safari compatibility still require device testing.

Playwright uses an iPhone 13-sized simulated viewport and the production preview server. The offline test warms the PWA, disables network access, and reloads from the service-worker cache.

## GitHub Pages deployment and iPhone installation

The production PWA uses IndexedDB for local data. Refreshing, closing/reopening the installed app, and service-worker updates do not clear tasks, goals, reports, reflections, or categories. Browser storage is not permanent, so export a backup regularly.

Build and inspect locally:

```bash
npm run type-check
npm run lint
npm test -- --run
npm run build
npm run preview -- --host 0.0.0.0 --port 4173
```

Local builds use `/` as the base path. GitHub Actions sets `VITE_BASE_PATH` to `/<repository-name>/`, so the manifest, service worker, cached navigation, icons, and assets work from a GitHub Pages project URL. Deployment is configured in [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml), but this workspace does not push or deploy anything.

To deploy after approval:

1. Push the project and `package-lock.json` to a GitHub repository whose default branch is `main`.
2. In Settings → Pages, choose **GitHub Actions** as the source.
3. Run the workflow from Actions → **Deploy Sankalp to GitHub Pages**.
4. Open `https://<account>.github.io/<repository-name>/`.

The workflow publishes only `dist/`; no `.env` files, credentials, browser databases, backups, or personal data are included. Review repository contents before the first push.

For iPhone installation, open the HTTPS GitHub Pages URL in Safari, tap Share → Add to Home Screen, keep the name **Sankalp**, and tap Add. Export a JSON backup before changing devices and import it on the new device. IndexedDB is device/browser-local, so Windows data will not automatically appear on the iPhone.

The Playwright mobile checks use a simulated iPhone 13 viewport. They do not replace physical iPhone/Safari verification.

## Backup and restore

Settings provides complete JSON backup and restore. Backups include a schema version, creation timestamp, categories, tasks, history, goals, planner snapshots, priorities, and reflections. Restore validates the file before changing data, asks for confirmation, saves an automatic pre-restore backup, and replaces data inside one IndexedDB transaction. Browser storage is not guaranteed permanent; keep regular backups outside the browser before clearing site data or changing devices.

Future deployment should serve `dist/` over HTTPS (or localhost for development), configure the chosen static host with SPA fallback to `index.html`, and verify the service-worker update flow. No hosting or deployment is performed by this repository.

- `src/App.tsx` — app shell, navigation, splash, and placeholder screens.
- `src/styles.css` and `src/theme.ts` — Lavender Bliss visual system.
- `src/db.ts` — Dexie database boundary, schema migrations, validation, task operations, category operations, and history.
- `src/test/` and `e2e/` — automated checks.
