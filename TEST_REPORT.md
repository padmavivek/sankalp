# Sankalp production-readiness test report

Date: 2026-12-04

## Automated results

| Area | Test case | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| Type safety | `npm run type-check` | TypeScript completes without errors | Completed successfully | Pass |
| Lint | `npm run lint` | No ESLint errors or warnings | Completed successfully | Pass |
| Unit/integration | `npm test -- --run` | Database, reports, backup, reflections, and shell tests pass | 16 tests passed | Pass |
| Production build | `npm run build` | Vite creates `dist/`, manifest, service worker, and precache | Completed; 18 assets precached | Pass |
| Navigation | `e2e/smoke.spec.ts` | Home, Planner, Reports, and Settings are reachable | Passed | Pass |
| Simulated mobile | Playwright `iPhone 13` device profile | Main flows fit an iPhone-sized viewport | Passed using Playwright emulation | Pass |
| PWA metadata | `e2e/pwa.spec.ts` | Manifest identity, standalone mode, theme colour, and icons are present | All assertions passed | Pass |
| Offline cache | `e2e/pwa.spec.ts` | Warmed production PWA serves its shell with network disabled | Passed from service-worker cache; WebKit reload itself was not used because it raised an engine error | Pass |
| Backup validation | `src/db.test.ts` | Invalid backup is rejected before existing data changes | Passed | Pass |
| Backup restore | `src/db.test.ts` | Valid backup restores all tables transactionally | Passed | Pass |
| Accessibility smoke | Vitest/Playwright | Navigation landmarks and major controls have accessible names | Passed for tested controls and landmarks | Pass |

## Manual review

| Area | Expected result | Actual result | Status |
| --- | --- | --- | --- |
| Backup warning | Users are told browser storage is not permanent | Visible in Settings | Pass |
| Reset safety | Reset requires explicit confirmation | Confirmation dialog implemented | Pass |
| Update safety | New service worker waits for user action and does not clear IndexedDB | Prompt registration and update action implemented | Pass |
| Responsive layout | Cards and controls remain usable on desktop and narrow screens | Mobile-first CSS and iPhone emulation passed | Pass |

## Unresolved limitations

- Testing used Playwright's simulated iPhone 13 viewport, not a physical iPhone. iPhone installation and Safari compatibility are not claimed as verified.
- Install icons are SVG assets. Some iOS versions prefer raster PNG Apple touch icons; physical-device validation should confirm icon behavior and add PNG exports if needed.
- Browser storage can be evicted or cleared by the browser/OS. Regular JSON backups remain necessary.
- The production build reports a non-blocking large JavaScript chunk warning because Recharts and XLSX are bundled.
- No external hosting or deployment was performed.
