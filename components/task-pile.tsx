import { BallFace } from "@/components/ball-face";
import type { SavedTask } from "@/lib/saved-tasks";

const slots = [
  "left-[14%] top-0 z-10",
  "left-[48%] top-[2%] z-10",
  "left-0 top-[40%] z-20",
  "left-[31%] top-[46%] z-30",
  "right-0 top-[40%] z-20",
];

function TaskBall({
  task,
  slot,
  onSelect,
}: {
  task: SavedTask;
  slot: string;
  onSelect: (task: SavedTask) => void;
}) {
  const label = task.name.trim() || "Untitled task";

  return (
    <li className={`absolute aspect-square w-[38%] ${slot}`}>
      <button
        type="button"
        aria-label={label}
        onClick={() => onSelect(task)}
        className="block size-full cursor-pointer"
      >
        <BallFace
          ball={task.ballId}
          className="pointer-events-none size-full drop-shadow-[0_10px_18px_rgba(51,67,62,0.12)]"
        />
      </button>
    </li>
  );
}

export function TaskPile({
  tasks,
  onSelect,
}: {
  tasks: SavedTask[];
  onSelect: (task: SavedTask) => void;
}) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <ul className="relative mx-4 aspect-[1/0.72] w-full list-none">
      {tasks.map((task, index) => (
        <TaskBall
          key={task.id}
          task={task}
          onSelect={onSelect}
          slot={
            tasks.length === 1
              ? "bottom-0 left-1/2 z-10 -translate-x-1/2"
              : (slots[index] ?? slots[0])
          }
        />
      ))}
    </ul>
  );
}
