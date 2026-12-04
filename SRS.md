# Software Requirements Specification

## Product

Sankalp — Be Better Than Yesterday — supports personal and professional planning, execution tracking, and continuous improvement for an individual user on iPhone and desktop browsers.

## Phase 1 requirements

1. Launch to an attractive branded splash screen.
2. Provide Home, Planner, Goals, Reports, and Settings navigation.
3. Render a responsive, touch-friendly interface with iPhone safe-area support.
4. Work as an installable offline PWA with local persistence foundations.
5. Keep the code modular and ready for incremental feature work.

## Phase 2 requirements: planning core

1. Seed Teaching, Department Work, Student Mentoring, Research, Career Development, Family, Finance, and Personal categories on first use.
2. Allow categories to be added, renamed, customized with icons/colours, and archived without deleting historical tasks.
3. Support task creation, editing, deletion with confirmation, duplication, completion, partial progress, priority changes, rescheduling, search, and filtering.
4. Require only a title for quick-add; apply sensible defaults and expose optional details progressively.
5. Keep status and progress consistent: completion always sets progress to 100%, and partial progress cannot leave a task marked Completed.
6. Persist tasks, categories, and task history locally in IndexedDB through Dexie, with safe schema migrations.
7. Provide Today, Upcoming, Weekly, Monthly, Overdue, and Completed planner views with compact local-date calendar selection.
8. Allow up to three daily priorities, one-tap completion, partial progress, execution notes, estimated/actual time, and rescheduling without losing original dates.
9. Support daily, weekly, and monthly recurrence intervals with optional end dates, idempotent occurrence generation, and no automatic completion/postponement of missed work.
10. Support hierarchical Yearly, Monthly, Weekly, and Custom goals with parent references, milestones, reflections, active/completed/overdue views, task linking, numeric targets, manual percentages, and optional sample data.

## Phase 3 requirements: dashboard

1. Show the Sankalp identity, local-time greeting/date, and a quote selected from a locally stored collection.
2. Show today's planned, completed, ongoing, and pending task counts from IndexedDB, with useful empty states for new users.
3. Display completion rate (`completed planned tasks / total planned tasks × 100`) separately from execution progress (average task percentage progress).
4. Compare yesterday's completed daily record with today's in-progress record and label the comparison periods clearly.
5. Show category progress, up to three daily priorities, active goal progress, and upcoming or overdue deadlines.
6. Refresh dashboard statistics immediately after local task, goal, or category changes and preserve historical values when tasks are rescheduled.
7. Keep the dashboard usable with empty, small, and large local datasets on iPhone and desktop browser widths.

## Phase 4 requirements: reports and self-reflection

1. Provide Daily, Weekly, Monthly, Yearly, and Custom report periods using local dates.
2. Display planned, completed, in-progress, pending, postponed, overdue, completion rate, execution progress, estimated versus actual time, category performance, goal achievement, and rescheduling frequency from stored data.
3. Use responsive Recharts bar, line, donut, horizontal category, and goal progress visualizations.
4. Distinguish tasks scheduled in a period from tasks completed during a period; rescheduling must preserve historical task-day records.
5. Allow offline CSV and Excel report export for the selected period.
6. Allow optional daily, weekly, and monthly reflections using supportive, non-judgmental prompts, and allow yesterday's reflection to be viewed.

## Phase 5 requirements: production offline readiness

1. Generate a valid standalone PWA manifest with Sankalp identity, Lavender Bliss theme colour, install icons, Apple touch metadata, and safe service-worker updates.
2. Precache application assets and required local resources so the production build can reload after network loss following an initial successful load.
3. Provide complete versioned JSON backup and validated transactional restore with confirmation, automatic pre-restore backup, last-backup display, and explicit reset controls.
4. Provide settings for category management, Lavender Bliss preference, motivational quote preference, week start, sample data access, backup/restore, and application information.
5. Test the production build at an iPhone-sized simulated viewport and document that this does not certify physical iPhone or Safari compatibility.

## Non-functional requirements

- No server, login, paid service, or cloud database.
- Body copy remains readable at mobile sizes and controls have touch-friendly hit areas.
- TypeScript must pass with strict checking.
- The production build must be reproducible with the documented npm scripts.

## Future functional areas

Daily planning, recurring routines, goal milestones, analytics, journaling/reflection, data export/import, theme preferences, and notification preferences.
