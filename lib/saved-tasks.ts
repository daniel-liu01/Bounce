import { balls } from "@/lib/balls";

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

export function saveTask(task: SavedTask) {
  const tasks = [...loadTasks(), task];
  window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function tasksForToday(tasks: SavedTask[], today = new Date()) {
  const key = isoDate(today);
  return tasks.filter((task) => task.date === null || task.date === key);
}

export function ballById(id: string) {
  return balls.find((ball) => ball.id === id) ?? balls[0];
}
