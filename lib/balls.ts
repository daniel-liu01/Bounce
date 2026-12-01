export type BallArt = {
  id: string;
  src: string;
  color: string;
};

export const balls: BallArt[] = [
  { id: "ball-1", src: "/balls/ball-1.png", color: "#7EB6E6" },
  { id: "ball-2", src: "/balls/ball-2.png", color: "#8FCB7A" },
  { id: "ball-3", src: "/balls/ball-3.png", color: "#C5B4F0" },
  { id: "ball-4", src: "/balls/ball-4.png", color: "#F3A594" },
  { id: "ball-5", src: "/balls/ball-5.png", color: "#F6E28A" },
  { id: "ball-6", src: "/balls/ball-6.png", color: "#B7E6C9" },
];

const LAST_BALL_KEY = "bounce-last-ball";
const ROTATION_KEY = "bounce-ball-rotation";

type Rotation = {
  order: string[];
  index: number;
};

export function ballById(id: string) {
  return balls.find((ball) => ball.id === id) ?? balls[0];
}

export function rememberBall(id: string) {
  window.localStorage.setItem(LAST_BALL_KEY, id);
}

function shuffle(values: string[]) {
  const next = [...values];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}

function readRotation(): Rotation | null {
  try {
    const raw = window.localStorage.getItem(ROTATION_KEY);
    if (!raw) {
      return null;
    }

    const rotation = JSON.parse(raw) as Rotation;
    const ids = balls.map((ball) => ball.id);
    const valid =
      Array.isArray(rotation.order) &&
      rotation.order.length === ids.length &&
      ids.every((id) => rotation.order.includes(id)) &&
      typeof rotation.index === "number" &&
      rotation.index >= 0 &&
      rotation.index <= ids.length;

    return valid ? rotation : null;
  } catch {
    return null;
  }
}

function nextOrder(previous: string[] | null) {
  const avoidFirst = previous?.at(-1) ?? window.localStorage.getItem(LAST_BALL_KEY);
  let order = shuffle(balls.map((ball) => ball.id));

  for (let attempt = 0; attempt < 8; attempt += 1) {
    if (avoidFirst && order[0] === avoidFirst && order.length > 1) {
      const swap = 1 + Math.floor(Math.random() * (order.length - 1));
      [order[0], order[swap]] = [order[swap], order[0]];
    }

    const changed = !previous || order.some((id, index) => id !== previous[index]);
    if (changed) {
      return order;
    }

    order = shuffle(balls.map((ball) => ball.id));
  }

  return order;
}

export function pickNextBall() {
  const current = readRotation();
  const rotation =
    current && current.index < current.order.length
      ? current
      : { order: nextOrder(current?.order ?? null), index: 0 };
  const choice = ballById(rotation.order[rotation.index] ?? balls[0].id);

  window.localStorage.setItem(
    ROTATION_KEY,
    JSON.stringify({ order: rotation.order, index: rotation.index + 1 }),
  );
  rememberBall(choice.id);
  return choice;
}
