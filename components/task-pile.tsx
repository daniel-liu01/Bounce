import { BallFace } from "@/components/ball-face";

const slots = [
  "left-[14%] top-0 z-10",
  "left-[48%] top-[2%] z-10",
  "left-0 top-[40%] z-20",
  "left-[31%] top-[46%] z-30",
  "right-0 top-[40%] z-20",
];

type PileTask = {
  id: string;
  name: string;
  ballId: string;
};

function TaskBall({ task, slot }: { task: PileTask; slot: string }) {
  return (
    <li aria-label={task.name} className={`absolute aspect-square w-[38%] ${slot}`}>
      <BallFace
        ball={task.ballId}
        className="size-full drop-shadow-[0_10px_18px_rgba(51,67,62,0.12)]"
      />
    </li>
  );
}

export function TaskPile({ tasks }: { tasks: PileTask[] }) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <ul className="relative mx-4 aspect-[1/0.72] w-full list-none">
      {tasks.map((task, index) => (
        <TaskBall
          key={task.id}
          task={task}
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
