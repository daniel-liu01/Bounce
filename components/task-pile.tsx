import { todayTasks, type TodayTask } from "@/lib/today-tasks";

const slots = [
  "left-[14%] top-0 z-10",
  "left-[48%] top-[2%] z-10",
  "left-0 top-[40%] z-20",
  "left-[31%] top-[46%] z-30",
  "right-0 top-[40%] z-20",
];

function TaskBall({ task, slot }: { task: TodayTask; slot: string }) {
  return (
    <li
      aria-label={task.name}
      className={`absolute aspect-square w-[38%] rounded-full shadow-[0_10px_18px_rgba(51,67,62,0.12)] ${slot}`}
      style={{ backgroundColor: task.color }}
    />
  );
}

export function TaskPile() {
  return (
    <ul className="relative mx-4 aspect-[1/0.72] w-full list-none">
      {todayTasks.map((task, index) => (
        <TaskBall key={task.id} task={task} slot={slots[index] ?? slots[0]} />
      ))}
    </ul>
  );
}
