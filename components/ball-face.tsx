import { ballById, type BallArt } from "@/lib/balls";

export function BallFace({
  ball,
  className = "",
}: {
  ball: BallArt | string;
  className?: string;
}) {
  const art = typeof ball === "string" ? ballById(ball) : ball;

  return (
    <img
      src={art.src}
      alt=""
      draggable={false}
      className={`aspect-square object-contain select-none ${className}`}
    />
  );
}
