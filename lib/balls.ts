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

export function ballById(id: string) {
  return balls.find((ball) => ball.id === id) ?? balls[0];
}

export function rememberBall(id: string) {
  window.localStorage.setItem(LAST_BALL_KEY, id);
}

export function pickNextBall() {
  const lastId = window.localStorage.getItem(LAST_BALL_KEY);
  const pool = balls.filter((ball) => ball.id !== lastId);
  const choices = pool.length > 0 ? pool : balls;
  const choice = choices[Math.floor(Math.random() * choices.length)] ?? balls[0];
  rememberBall(choice.id);
  return choice;
}
