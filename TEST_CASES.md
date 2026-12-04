# Test cases

| ID | Scenario | Expected result | Coverage |
| --- | --- | --- | --- |
| TC-001 | Open app | Branded splash appears | Playwright |
| TC-002 | Start app | Home dashboard is visible | Vitest + Playwright |
| TC-003 | Tap each bottom tab | Correct placeholder page is displayed | Vitest (representative Goals flow) |
| TC-004 | Tap focus task | Task changes to completed state and writes a local record | Manual / future integration test |
| TC-005 | Install as PWA | Manifest and service worker are generated in production build | Build verification |
| TC-006 | iPhone viewport | Bottom navigation respects safe-area inset | Manual device QA |
| TC-007 | First database open | Eight default categories are created | Vitest |
| TC-008 | Empty quick-add title | Validation prevents saving | Vitest |
| TC-009 | Complete a task | Status becomes Completed and progress becomes 100% | Vitest |
| TC-010 | Partial progress | Progress updates and status becomes In Progress | Vitest |
| TC-011 | Reschedule a task | New date is stored and old/new dates are in history | Vitest |
| TC-012 | Archive a category | Category is archived and its historical tasks remain | Vitest |
| TC-013 | Search and filter | Matching tasks are returned by search/category/priority/status | Vitest |
| TC-014 | Planner flow | Quick-add form, task list, and navigation load on iPhone viewport | Playwright/manual |
| TC-015 | Date selection | Selected local date returns only tasks scheduled for that date | Vitest |
| TC-016 | Recurring task | Daily recurrence generates bounded occurrences once, without duplicates | Vitest |
| TC-017 | Overdue view | Incomplete tasks before local today are detected; completed tasks are excluded | Vitest |
| TC-018 | Planner views | Today, Upcoming, Weekly, Monthly, Overdue, and Completed tabs are available | Playwright/manual |
| TC-019 | Numeric goal | Progress is calculated from current/target and achievement beyond target is exposed | Vitest |
| TC-020 | Task-based goal | Progress is the average of directly linked task progress | Vitest |
| TC-021 | Hierarchical goals | Parent and child links do not double-count the same task | Vitest |
| TC-022 | Goal views | Active, Completed, and Overdue goal filters are available | Manual |
| TC-023 | Empty dashboard | No planned tasks shows an empty state and no misleading percentage | Vitest |
| TC-024 | Dashboard metrics | Completion rate and average execution progress use distinct database values | Vitest |
| TC-025 | Historical dashboard | Rescheduling preserves the original daily record for comparison | Vitest |
| TC-026 | Dashboard scale | Dashboard aggregation remains correct for a larger local task set | Vitest |
| TC-027 | Dashboard UI | Header, quote, circular progress, counts, comparison, priorities, goals, deadlines, and quick add render responsively | Vitest/manual |
| TC-028 | Report range filtering | Daily, weekly, monthly, yearly, and custom ranges include task-day records by scheduled date | Vitest/manual |
| TC-029 | Report calculations | Status counts, rates, time totals, overdue work, and rescheduling frequency use stored values | Vitest |
| TC-030 | Completion timing | Originally planned and completed-during-period metrics remain distinct | Vitest |
| TC-031 | Report export | Selected report exports to CSV and XLSX locally | Vitest/manual |
| TC-032 | Reflection persistence | Optional daily/weekly/monthly answers persist and yesterday lookup works | Vitest/manual |
| TC-033 | Reports navigation | Reports tab renders charts, metrics, exports, and reflection panel | Vitest + Playwright |

The automated suite covers database behavior, goal calculations, the shell, and a browser smoke path. Reports remains a later-phase placeholder.
