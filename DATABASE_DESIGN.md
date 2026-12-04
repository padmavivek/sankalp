# Database design

Sankalp uses IndexedDB through Dexie.js. The database is local to the device and is intentionally isolated behind `src/db.ts` so the UI does not depend directly on storage implementation details.

## Current schema: Version 6

Migrations seed missing default categories, convert any phase-1 `planningItems` rows into tasks under Personal, add planner/goal tables, and create task-day snapshots. Existing tasks are never removed when a category is archived.

### `categories`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | UUID primary key |
| `name` | string | User-facing category name |
| `icon` | string | Lucide icon key |
| `color` | string | Pastel colour token |
| `archived` | boolean | Hides category from new-task selection |
| `createdAt`, `modifiedAt` | ISO datetime | Audit timestamps |

### `tasks`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | UUID primary key |
| `title` | string | Required |
| `description`, `notes` | string | Optional context |
| `categoryId` | string | Category reference retained after archive |
| `plannedDate` | ISO date | Required planning date |
| `startTime`, `deadline` | string | Optional time fields |
| `priority` | enum | High, Medium, Low |
| `status` | enum | Pending, In Progress, Completed, Postponed |
| `progress` | number | Clamped to 0–100; 100 means Completed |
| `estimatedDuration`, `actualDuration` | number | Optional minutes |
| `goalId` | string | Optional future goal reference |
| `completionDate` | ISO datetime | Set when completed |
| `createdAt`, `modifiedAt` | ISO datetime | Audit timestamps |

### `taskHistory`

Records task creation, edits, progress changes, completion, duplication, deletion, and rescheduling. Rescheduling stores both the old and new planned dates so task history remains available even after the task moves.

Version 3 adds `dailyPriorities` with a compound `[date+taskId]` key, recurrence fields on tasks, a compound recurrence/date index for idempotent generation, and `originalPlannedDate` for preserving the first planned date. Version 4 adds `goals`, `goalMilestones`, and the many-to-many `goalTasks` link table. Date-only values are generated from the device's local timezone.

Task-based goal progress averages only the tasks directly linked to that goal. Child goal links are not inherited by parents, preventing hierarchical double-counting.

### `taskDayRecords`

Task-day records preserve the planned work cohort used by the dashboard. A reschedule keeps the old date record and creates a record for the new date, so moving unfinished work cannot erase or improve historical daily statistics. Dashboard completion rate is completed records divided by planned records; execution progress is the average recorded progress. Both are `null` when no tasks are planned.

### `reflections`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable `${period}:${date}` key for one reflection per period/date |
| `period` | enum | Daily, Weekly, or Monthly |
| `date` | ISO date | Local date represented by the reflection |
| question fields | string | Optional answers for achievement, wellbeing, blockers, improvement, priorities, and pride |
| `createdAt`, `modifiedAt` | ISO datetime | Local audit timestamps |

### Dashboard and report data

Dashboard metrics are derived locally from `taskDayRecords`, current tasks, categories, daily priorities, goals, and task history. A browser-local `sankalp:data-changed` event prompts visible dashboard instances to refresh immediately after task, goal, or category mutations. No remote analytics or server state is used.

Reports use task-day records whose scheduled date falls inside the selected range. `originallyPlanned` counts distinct tasks whose first planned date falls inside the range. `completedDuringPeriod` uses the task completion timestamp, independently of the planned date. Reschedules are counted from task-history events whose change timestamp falls inside the range. Estimated and actual minutes are summed once per distinct task. These rules intentionally keep planned workload and completion timing separate.

### Backup guarantees

JSON backups contain all current tables plus `schemaVersion` and `createdAt`. Restore validates the envelope and required table arrays before mutation, writes the current database to a local automatic-backup slot, then clears and repopulates all tables in one Dexie transaction. IndexedDB rollback protects against a transaction failure; browser storage itself remains best-effort and is not a permanent backup medium.

## Version 1 legacy table

### `planningItems`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | number | Auto-increment primary key |
| `title` | string | Human-readable planning item |
| `date` | ISO date string | Day assigned to the item |
| `completed` | boolean | Execution state |
| `createdAt` | ISO datetime string | Creation timestamp |

The legacy schema is retained only as a migration source. Future changes should use explicit Dexie migrations and retain backward compatibility for existing local users.
