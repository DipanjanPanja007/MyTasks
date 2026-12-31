import AsyncStorage from '@react-native-async-storage/async-storage';
import { syncReminders } from './reminders';
import { dayKey, toDate } from './dates';
export { dayKey, toDate };

const KEY = 'tasks.v1';
const AHEAD = 14; // daily copies (and their reminders) made this many days ahead

export const addDays = (key, n) => { const d = toDate(key); d.setDate(d.getDate() + n); return dayKey(d); };
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Daily copies have the id "series@date", so a day can never be added twice.
export function fillRepeats(tasks, today = dayKey()) {
  const latest = new Map();
  for (const t of tasks) {
    if (t.seriesId && !(latest.get(t.seriesId)?.date > t.date)) latest.set(t.seriesId, t);
  }
  const out = [...tasks];
  for (const t of latest.values()) {
    if (t.repeat !== 'daily') continue;
    for (let d = addDays(t.date, 1); d <= addDays(today, AHEAD); d = addDays(d, 1)) {
      out.push({ ...t, id: `${t.seriesId}@${d}`, date: d, done: false, completedAt: null });
    }
  }
  return out;
}

// Deleting a daily task removes that day onwards and stops the repeat. Past days stay.
export function removeTask(tasks, task) {
  if (!task.seriesId) return tasks.filter((t) => t.id !== task.id);
  return tasks
    .filter((t) => !(t.seriesId === task.seriesId && t.date >= task.date))
    .map((t) => (t.seriesId === task.seriesId ? { ...t, repeat: 'none' } : t));
}

export function upsert(tasks, form, old) {
  const rest = old ? removeTask(tasks, old) : tasks;
  const seriesId = form.repeat === 'daily' ? newId() : undefined;
  const id = seriesId ? `${seriesId}@${form.date}` : newId();
  const done = !!old?.done && old.date === form.date;
  return [...rest, { ...form, id, seriesId, done, completedAt: done ? old.completedAt : null }];
}

export const toggle = (tasks, id) =>
  tasks.map((t) => (t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : new Date().toISOString() } : t));

// Every read and write goes through this queue so two changes cannot overwrite each other.
let queue = Promise.resolve();
export function update(change = (t) => t) {
  const run = queue.then(async () => {
    const raw = await AsyncStorage.getItem(KEY);
    const tasks = fillRepeats(change(fillRepeats(raw ? JSON.parse(raw) : [])));
    await AsyncStorage.setItem(KEY, JSON.stringify(tasks));
    await syncReminders(tasks).catch((e) => console.warn('Reminders', e));
    return tasks;
  });
  queue = run.catch(() => {});
  return run;
}
