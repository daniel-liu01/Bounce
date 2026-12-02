export { ballById } from "@/lib/balls";

export type SavedTask = {
  id: string;
  name: string;
  notes: string;
  ballId: string;
  color: string;
  date: string | null;
  time: string | null;
};

const TASKS_KEY = "bounce-tasks";

export function isoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function loadTasks(): SavedTask[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(TASKS_KEY);
    const parsed = raw ? (JSON.parse(raw) as SavedTask[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function storeTasks(tasks: SavedTask[]) {
  window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function saveTask(task: SavedTask) {
  storeTasks([...loadTasks(), task]);
}

export function updateTask(id: string, patch: Partial<SavedTask>) {
  storeTasks(
    loadTasks().map((task) => (task.id === id ? { ...task, ...patch, id: task.id } : task)),
  );
}

export function removeTask(id: string) {
  storeTasks(loadTasks().filter((task) => task.id !== id));
}

export function tasksForToday(tasks: SavedTask[], today = new Date()) {
  const key = isoDate(today);
  return tasks.filter((task) => task.date === null || task.date === key);
}

export function tasksForDate(tasks: SavedTask[], date: string) {
  return tasks.filter((task) => task.date === date);
}

export function dateFromIso(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

