import 'fake-indexeddb/auto';
import { addCategory, addDays, addGoal, addTask, archiveCategory, calculateGoalProgress, completeTask, createBackup, db, duplicateTask, ensureRecurringOccurrences, getDashboardMetrics, getReflection, getReportData, getTasks, linkTaskToGoal, reportToCsv, restoreBackup, saveReflection, seedDefaultCategories, today, updateTask, validateBackup, validateTaskTitle } from './db';

describe('Sankalp local database', () => {
  beforeEach(async () => { await db.taskHistory.clear(); await db.taskDayRecords.clear(); await db.dailyPriorities.clear(); await db.goalTasks.clear(); await db.goals.clear(); await db.goalMilestones.clear(); await db.reflections.clear(); await db.tasks.clear(); await db.categories.clear(); await seedDefaultCategories(); });

  it('deduplicates category names without losing task references', async () => {
    const original = (await db.categories.toArray())[0];
    const duplicateId = crypto.randomUUID();
    await db.categories.add({ ...original, id: duplicateId, createdAt: new Date(Date.now() + 1000).toISOString(), modifiedAt: new Date().toISOString() });
    const task = await addTask({ title: 'Preserve category history', categoryId: duplicateId, plannedDate: today() });

    await seedDefaultCategories();

    const matching = (await db.categories.toArray()).filter((category) => category.name === original.name);
    expect(matching).toHaveLength(1);
    expect((await db.tasks.get(task.id))?.categoryId).toBe(matching[0].id);
  });

  it('rejects new duplicate category names', async () => {
    await expect(addCategory({ name: ' teaching ', icon: 'BookOpen', color: '#DCCAF5' })).rejects.toThrow(/already exists/i);
  });

  it('seeds all default categories and validates quick-add titles', async () => {
    expect(await db.categories.count()).toBe(8);
    expect(() => validateTaskTitle('   ')).toThrow('Task title is required');
  });

  it('persists tasks, keeps progress and status consistent, and records reschedules', async () => {
    const category = (await db.categories.toArray())[0];
    const task = await addTask({ title: 'Prepare lecture', categoryId: category.id, plannedDate: today() });
    await updateTask(task.id, { progress: 40, status: 'In Progress' });
    await completeTask(task.id);
    const completed = await db.tasks.get(task.id);
    expect(completed?.progress).toBe(100);
    expect(completed?.status).toBe('Completed');
    await updateTask(task.id, { plannedDate: '2030-01-02' });
    expect(await db.taskHistory.where('taskId').equals(task.id).count()).toBe(4);
    expect((await getTasks({ plannedDate: '2030-01-02' })).some((item) => item.id === task.id)).toBe(true);
  });

  it('duplicates and filters tasks without losing the original', async () => {
    const category = (await db.categories.toArray())[0];
    const original = await addTask({ title: 'Review paper', categoryId: category.id, plannedDate: today(), priority: 'High' });
    const copy = await duplicateTask(original.id);
    expect(copy.title).toContain('(copy)');
    expect((await getTasks({ search: 'paper', priority: 'High' })).length).toBe(2);
  });

  it('archives categories without deleting historical tasks', async () => {
    const category = (await db.categories.toArray())[0];
    const task = await addTask({ title: 'Keep history', categoryId: category.id, plannedDate: today() });
    await archiveCategory(category.id);
    expect((await db.tasks.get(task.id))?.categoryId).toBe(category.id);
    expect((await db.categories.get(category.id))?.archived).toBe(true);
  });

  it('supports selected-date filtering, overdue detection, and recurring generation without duplicates', async () => {
    const category = (await db.categories.toArray())[0];
    const recurring = await addTask({ title: 'Daily reflection', categoryId: category.id, plannedDate: '2031-01-01', recurrence: { frequency: 'daily', interval: 1, endDate: '2031-01-04' } });
    await ensureRecurringOccurrences('2031-01-04');
    await ensureRecurringOccurrences('2031-01-04');
    expect((await getTasks({ plannedDate: '2031-01-03' })).length).toBe(1);
    expect(await db.tasks.where('recurrenceId').equals(recurring.recurrenceId!).count()).toBe(4);
    const overdue = await addTask({ title: 'Old follow-up', categoryId: category.id, plannedDate: '2020-01-01' });
    expect((await getTasks({ overdue: true })).some((task) => task.id === overdue.id)).toBe(true);
  });

  it('calculates numeric and task-based goal progress without hierarchical double-counting', async () => {
    const category = (await db.categories.toArray())[0];
    const numeric = await addGoal({ title: 'Save', categoryId: category.id, type: 'Monthly', startDate: today(), targetDate: '2030-01-31', priority: 'High', progressMethod: 'numeric', currentProgress: 125, targetValue: 100, unit: 'Rs.' });
    const numericProgress = await calculateGoalProgress(numeric.id);
    expect(numericProgress.percent).toBe(100);
    expect(numericProgress.beyondTarget).toBe(25);
    const parent = await addGoal({ title: 'Parent', categoryId: category.id, type: 'Yearly', startDate: today(), targetDate: '2030-12-31', priority: 'Medium', progressMethod: 'task-based' });
    const child = await addGoal({ title: 'Child', categoryId: category.id, type: 'Monthly', startDate: today(), targetDate: '2030-01-31', priority: 'Medium', progressMethod: 'task-based', parentGoalId: parent.id });
    const task = await addTask({ title: 'Shared action', categoryId: category.id, plannedDate: today(), progress: 60, status: 'In Progress' });
    await linkTaskToGoal(parent.id, task.id); await linkTaskToGoal(child.id, task.id);
    expect((await calculateGoalProgress(parent.id)).percent).toBe(60);
    expect((await calculateGoalProgress(child.id)).percent).toBe(60);
    expect((await calculateGoalProgress(parent.id)).linkedTaskIds).toEqual([task.id]);
  });

  it('returns distinct empty dashboard metrics when no tasks are planned', async () => {
    const metrics = await getDashboardMetrics(today());
    expect(metrics.total).toBe(0);
    expect(metrics.completionRate).toBeNull();
    expect(metrics.executionProgress).toBeNull();
  });

  it('calculates completion rate and average execution progress from task-day records', async () => {
    const category = (await db.categories.toArray())[0];
    await addTask({ title: 'Pending', categoryId: category.id, plannedDate: today(), progress: 0 });
    await addTask({ title: 'Half done', categoryId: category.id, plannedDate: today(), progress: 50, status: 'In Progress' });
    await addTask({ title: 'Done', categoryId: category.id, plannedDate: today(), progress: 100, status: 'Completed' });
    const metrics = await getDashboardMetrics(today());
    expect(metrics.total).toBe(3);
    expect(metrics.completed).toBe(1);
    expect(metrics.completionRate).toBeCloseTo(33.333);
    expect(metrics.executionProgress).toBe(50);
  });

  it('preserves yesterday statistics when a task is rescheduled to today', async () => {
    const category = (await db.categories.toArray())[0];
    const yesterday = addDays(today(), -1);
    const task = await addTask({ title: 'Reschedule me', categoryId: category.id, plannedDate: yesterday });
    await updateTask(task.id, { plannedDate: today() });
    expect((await getDashboardMetrics(yesterday)).total).toBe(1);
    expect((await getDashboardMetrics(today())).total).toBe(1);
  });

  it('scales dashboard aggregation across a larger task set', async () => {
    const category = (await db.categories.toArray())[0];
    await Promise.all(Array.from({ length: 50 }, (_, index) => addTask({ title: `Task ${index}`, categoryId: category.id, plannedDate: today(), progress: index % 2 ? 100 : 20, status: index % 2 ? 'Completed' : 'In Progress' })));
    const metrics = await getDashboardMetrics(today());
    expect(metrics.total).toBe(50);
    expect(metrics.completed).toBe(25);
    expect(metrics.categories[0].total).toBe(50);
  });

  it('filters report data by planned date and separates completion timing', async () => {
    const category = (await db.categories.toArray())[0];
    const start = '2032-04-01'; const end = '2032-04-03';
    const planned = await addTask({ title: 'Planned in range', categoryId: category.id, plannedDate: '2032-04-01', estimatedDuration: 60, actualDuration: 45 });
    await completeTask(planned.id);
    await addTask({ title: 'Outside range', categoryId: category.id, plannedDate: '2032-05-01' });
    const report = await getReportData(start, end);
    expect(report.totalPlanned).toBe(1);
    expect(report.completed).toBe(1);
    expect(report.estimatedMinutes).toBe(60);
    expect(report.actualMinutes).toBe(45);
    expect(report.daily).toHaveLength(3);
  });

  it('keeps rescheduling frequency and original planned dates visible in reports', async () => {
    const category = (await db.categories.toArray())[0];
    const start = today(); const end = addDays(start, 2);
    const task = await addTask({ title: 'Move this plan', categoryId: category.id, plannedDate: start });
    await updateTask(task.id, { plannedDate: end });
    const report = await getReportData(start, end);
    expect(report.totalPlanned).toBe(2);
    expect(report.originallyPlanned).toBe(1);
    expect(report.reschedules).toBe(1);
  });

  it('persists optional reflections and exports report data as CSV', async () => {
    await saveReflection({ period: 'Daily', date: '2032-07-01', achieved: 'Finished a chapter' });
    expect((await getReflection('Daily', '2032-07-01'))?.achieved).toBe('Finished a chapter');
    const csv = reportToCsv(await getReportData('2032-07-01', '2032-07-01'));
    expect(csv).toContain('Total planned tasks');
    expect(csv).toContain('Date,Planned,Completed,Progress');
  });

  it('creates a versioned backup and restores all local tables transactionally', async () => {
    const category = (await db.categories.toArray())[0];
    await addTask({ title: 'Backup me', categoryId: category.id, plannedDate: today() });
    await saveReflection({ period: 'Daily', date: today(), proud: 'Backed up my work' });
    const backup = await createBackup();
    expect(backup.schemaVersion).toBe(1);
    expect(backup.data.tasks).toHaveLength(1);
    await db.tasks.clear();
    await expect(restoreBackup({ ...backup, data: { ...backup.data, tasks: 'invalid' } })).rejects.toThrow(/task/i);
    expect(await db.tasks.count()).toBe(0);
    await restoreBackup(backup);
    expect(await db.tasks.count()).toBe(1);
    expect(await db.reflections.count()).toBe(1);
  });

  it('rejects malformed backups before changing existing data', async () => {
    const category = (await db.categories.toArray())[0];
    await addTask({ title: 'Keep me', categoryId: category.id, plannedDate: today() });
    expect(() => validateBackup({ schemaVersion: 99 })).toThrow(/invalid|unsupported/i);
    expect(await db.tasks.count()).toBe(1);
  });
});
