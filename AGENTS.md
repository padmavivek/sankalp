# Agent notes

Sankalp is an offline-first Ionic React PWA. Keep the app usable without a network connection after the first load. Avoid adding backend services, authentication, or paid dependencies.

## Working agreements

- Use TypeScript and functional React components.
- Keep persistent data access behind `src/db.ts`.
- Preserve the Lavender Bliss tokens in `src/theme.ts` and accessible contrast.
- Add or update a focused Vitest test for component behavior and a Playwright smoke test for major navigation changes.
- Run `npm run type-check`, `npm run lint`, `npm test`, and `npm run build` before handing off changes.
