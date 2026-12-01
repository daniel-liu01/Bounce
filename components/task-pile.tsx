"use client";

import { useEffect, useRef, useState } from "react";
import { BallFace } from "@/components/ball-face";
import type { SavedTask } from "@/lib/saved-tasks";

const BALL_RATIO = 0.38;
const CONTACT = 1;
const DRAG_SPEED = 8;

type Body = {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  angle: number;
  restAngle: number;
  va: number;
  bounces: number;
  counted: boolean;
  rose: boolean;
  lockY: number;
  live: boolean;
  wasAirborne: boolean;
  dragging: boolean;
  moved: boolean;
  pointerId: number | null;
  grabX: number;
  grabY: number;
};

function placeBall(index: number, count: number, width: number, height: number) {
  const padX = 16;
  const size = (width - padX * 2) * BALL_RATIO;
  const minX = padX;
  const maxX = width - padX - size;
  const floorY = Math.max(8, height - 12 - size);
  const gap = size * CONTACT;
  const perRow = Math.max(1, Math.floor((maxX - minX + size) / gap));
  const rowDy = Math.sqrt(Math.max(gap * gap - (gap / 2) * (gap / 2), 1));
  const rows: number[] = [];
  let left = count;
  let below = Math.min(perRow, left);

  rows.push(below);
  left -= below;
  while (left > 0) {
    const fit = below <= 1 ? 1 : Math.min(left, below - 1);
    rows.push(fit);
    left -= fit;
    below = fit;
  }

  let cursor = 0;
  for (let row = 0; row < rows.length; row += 1) {
    const across = rows[row];
    if (index < cursor + across) {
      const column = index - cursor;
      const span = (across - 1) * gap;
      const mid = (minX + maxX) / 2;
      return {
        x: clamp(mid - span / 2 + column * gap, minX, maxX),
        y: clamp(floorY - row * rowDy, 8, floorY),
        size,
      };
    }
    cursor += across;
  }

  return { x: (minX + maxX) / 2, y: floorY, size };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function ensureMotion(body: Body) {
  if (Number.isFinite(body.restAngle)) {
    return;
  }

  body.restAngle = Math.random() * 90 - 45;
  body.angle = body.restAngle;
  body.va = 0;
  body.bounces = 0;
  body.counted = false;
  body.rose = true;
  body.lockY = body.y;
  body.live = false;
  body.wasAirborne = false;
}

function stillLively(body: Body) {
  return body.live && body.bounces < 3;
}

function keepsBounce(body: Body) {
  if (body.dragging || body.vy < -0.8) {
    return true;
  }

  return stillLively(body) && body.rose;
}

function countBounce(body: Body) {
  if (!stillLively(body) || !body.wasAirborne || body.counted || !body.rose) {
    return;
  }

  body.bounces += 1;
  body.counted = true;
  body.rose = false;
  body.lockY = body.y;
  const rebound = [5.2, 3.6, 2.4][Math.min(2, body.bounces - 1)];
  if (body.vy > -rebound) {
    body.vy = -rebound;
  }
  if (body.bounces >= 3) {
    body.live = false;
  }
}

function tilt(body: Body) {
  const lean = clamp(body.vx * 1.8, -18, 18);
  const goal = clamp(body.restAngle + lean, -45, 45);
  body.va += (goal - body.angle) * (body.dragging ? 0.2 : 0.05);
  body.va *= body.dragging ? 0.7 : 0.9;
  body.angle = clamp(body.angle + body.va, -45, 45);
}

function pose(body: Body) {
  return `translate3d(${body.x}px, ${body.y}px, 0) rotate(${body.angle}deg)`;
}

export function TaskPile({
  tasks,
  onSelect,
}: {
  tasks: SavedTask[];
  onSelect: (task: SavedTask) => void;
}) {
  const container = useRef<HTMLUListElement>(null);
  const bodies = useRef(new Map<string, Body>());
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const frame = useRef(0);
  const kickRef = useRef<() => void>(() => {});
  const tasksRef = useRef(tasks);
  const onSelectRef = useRef(onSelect);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  tasksRef.current = tasks;
  onSelectRef.current = onSelect;

  useEffect(() => {
    const element = container.current;
    if (!element) {
      return;
    }

    const paint = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (width === 0 || height === 0) {
        return;
      }

      const ids = new Set(tasksRef.current.map((task) => task.id));
      for (const id of bodies.current.keys()) {
        if (!ids.has(id)) {
          bodies.current.delete(id);
        }
      }

      tasksRef.current.forEach((task, index) => {
        if (bodies.current.has(task.id)) {
          return;
        }

        const placed = placeBall(index, tasksRef.current.length, width, height);
        const restAngle = Math.random() * 90 - 45;
        bodies.current.set(task.id, {
          id: task.id,
          x: placed.x,
          y: placed.y,
          vx: 0,
          vy: 0,
          tx: placed.x,
          ty: placed.y,
          angle: restAngle,
          restAngle,
          va: 0,
          bounces: 0,
          counted: false,
          rose: true,
          lockY: placed.y,
          live: false,
          wasAirborne: false,
          dragging: false,
          moved: false,
          pointerId: null,
          grabX: 0,
          grabY: 0,
        });
      });

      const size = (width - 32) * BALL_RATIO;
      for (const body of bodies.current.values()) {
        const node = nodes.current.get(body.id);
        if (!node) {
          continue;
        }

        const maxX = width - 16 - size;
        const maxY = Math.max(8, height - 12 - size);
        ensureMotion(body);
        body.x = clamp(body.x, 16, maxX);
        body.y = clamp(body.y, 8, maxY);
        node.style.width = `${size}px`;
        node.style.zIndex = body.dragging ? "40" : String(Math.round(body.y));
        node.style.transform = pose(body);
      }

      setReady(true);
    };

    const step = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      const size = (width - 32) * BALL_RATIO;
      const minX = 16;
      const minY = 8;
      const maxX = width - 16 - size;
      const floorY = Math.max(minY, height - 12 - size);
      const bounds = { minX, maxX, minY, maxY: floorY };
      let moving = false;
      const list = [...bodies.current.values()];

      for (const body of list) {
        ensureMotion(body);
        body.counted = false;
        if (body.dragging) {
          const follow = 0.42;
          body.vx = clamp((body.tx - body.x) * follow, -DRAG_SPEED, DRAG_SPEED);
          body.vy = clamp((body.ty - body.y) * follow, -DRAG_SPEED, DRAG_SPEED);
          moving = true;
        } else if (
          !stillLively(body) &&
          Math.abs(body.vx) < 0.35 &&
          Math.abs(body.vy) < 0.35 &&
          supported(body, list, size, floorY)
        ) {
          body.vx = 0;
          body.vy = 0;
        } else {
          body.vy += 0.1;
          body.vx *= 0.996;
          moving = true;
          rollOffCrown(body, list, size, floorY);
        }

        tilt(body);
        body.x += body.vx;
        body.y += body.vy;
        keepInside(body, bounds);
      }

      for (let pass = 0; pass < 4; pass += 1) {
        liftCrowded(list, size, bounds);
        for (let index = 0; index < list.length; index += 1) {
          for (let other = index + 1; other < list.length; other += 1) {
            bounceApart(list[index], list[other], size, bounds, pass);
          }
        }
      }

      for (let pass = 0; pass < 6; pass += 1) {
        liftCrowded(list, size, bounds);
        for (let index = 0; index < list.length; index += 1) {
          for (let other = index + 1; other < list.length; other += 1) {
            unwedge(list[index], list[other], size, bounds);
          }
        }
        for (const body of list) {
          seatInPocket(body, list, size, bounds);
        }
      }

      for (let index = 0; index < list.length; index += 1) {
        for (let other = index + 1; other < list.length; other += 1) {
          settleTouch(list[index], list[other], size);
        }
      }

      for (const body of list) {
        keepInside(body, bounds);
        const grounded = body.y >= floorY - 1 || overlapsAny(body, list, size * CONTACT);
        if (body.lockY - body.y > 20) {
          body.rose = true;
        }
        body.wasAirborne = !body.dragging && !grounded;
        if (Math.abs(body.va) > 0.15) {
          moving = true;
        }
      }

      const touching = !pairsOverlap(list, size);
      const settled =
        touching &&
        list.every(
          (body) =>
            !body.dragging &&
            Math.abs(body.vx) < 0.35 &&
            Math.abs(body.vy) < 0.35 &&
            supported(body, list, size, floorY),
        );

      if (settled) {
        for (const body of list) {
          body.vx = 0;
          body.vy = 0;
        }
      } else {
        moving = true;
      }

      for (const body of list) {
        const node = nodes.current.get(body.id);
        if (!node) {
          continue;
        }

        node.style.width = `${size}px`;
        node.style.zIndex = body.dragging ? "40" : String(Math.round(body.y));
        node.style.transform = pose(body);
      }

      if (moving) {
        frame.current = requestAnimationFrame(step);
      } else {
        frame.current = 0;
      }
    };

    const kick = () => {
      if (frame.current === 0) {
        frame.current = requestAnimationFrame(step);
      }
    };
    kickRef.current = kick;

    paint();
    const observer = new ResizeObserver(() => {
      paint();
    });
    observer.observe(element);
    kick();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onRelease);
    window.addEventListener("pointercancel", onRelease);

    function pointToTarget(body: Body, event: PointerEvent) {
      const rect = element!.getBoundingClientRect();
      const size = (rect.width - 32) * BALL_RATIO;
      body.tx = clamp(event.clientX - rect.left - size / 2, 16, rect.width - 16 - size);
      body.ty = clamp(
        event.clientY - rect.top - size / 2,
        8,
        Math.max(8, rect.height - 12 - size),
      );
    }

    function onMove(event: PointerEvent) {
      for (const body of bodies.current.values()) {
        if (body.pointerId !== event.pointerId) {
          continue;
        }

        const distance = Math.hypot(event.clientX - body.grabX, event.clientY - body.grabY);
        if (!body.moved && distance > 8) {
          body.moved = true;
          body.dragging = true;
          setActiveId(body.id);
        }

        if (body.dragging) {
          pointToTarget(body, event);
          kick();
        }
      }
    }

    function onRelease(event: PointerEvent) {
      for (const body of bodies.current.values()) {
        if (body.pointerId !== event.pointerId) {
          continue;
        }

        body.pointerId = null;
        const task = tasksRef.current.find((item) => item.id === body.id);
        if (body.dragging) {
          body.dragging = false;
          body.live = true;
          body.bounces = 0;
          body.wasAirborne = true;
          body.rose = true;
          body.lockY = body.y;
          body.vx = clamp(body.vx, -DRAG_SPEED, DRAG_SPEED);
          body.vy = clamp(body.vy, -DRAG_SPEED, DRAG_SPEED);
          setActiveId(null);
          kick();
        } else if (task && event.type !== "pointercancel") {
          onSelectRef.current(task);
        }
        body.moved = false;
      }
    }

    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointercancel", onRelease);
      if (frame.current !== 0) {
        cancelAnimationFrame(frame.current);
        frame.current = 0;
      }
    };
  }, [tasks]);

  function grab(event: React.PointerEvent<HTMLButtonElement>, task: SavedTask) {
    const body = bodies.current.get(task.id);
    const element = container.current;
    if (!body || !element) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    body.pointerId = event.pointerId;
    body.moved = false;
    body.dragging = false;
    body.grabX = event.clientX;
    body.grabY = event.clientY;
    body.va += body.angle > 0 ? -8 : 8;
    kickRef.current();
    const rect = element.getBoundingClientRect();
    const size = (rect.width - 32) * BALL_RATIO;
    body.tx = clamp(event.clientX - rect.left - size / 2, 16, rect.width - 16 - size);
    body.ty = clamp(
      event.clientY - rect.top - size / 2,
      8,
      Math.max(8, rect.height - 12 - size),
    );
  }

  if (tasks.length === 0) {
    return null;
  }

  return (
    <ul
      ref={container}
      className={`absolute inset-0 overflow-hidden touch-none list-none ${ready ? "" : "opacity-0"}`}
    >
      {tasks.map((task) => {
        const label = task.name.trim() || "Untitled task";
        const active = activeId === task.id;

        return (
          <li key={task.id}>
            <button
              type="button"
              aria-label={label}
              ref={(node) => {
                if (node) {
                  nodes.current.set(task.id, node);
                } else {
                  nodes.current.delete(task.id);
                }
              }}
              onPointerDown={(event) => grab(event, task)}
              onContextMenu={(event) => event.preventDefault()}
              className={`absolute top-0 left-0 origin-center aspect-square touch-none ${
                active ? "cursor-grabbing" : "cursor-grab"
              }`}
            >
              <BallFace
                ball={task.ballId}
                className={`pointer-events-none size-full ${
                  active
                    ? "drop-shadow-[0_18px_24px_rgba(51,67,62,0.28)]"
                    : "drop-shadow-[0_10px_18px_rgba(51,67,62,0.12)]"
                }`}
              />
              <span className="pointer-events-none absolute bottom-[18%] left-1/2 w-[62%] -translate-x-1/2 truncate text-center text-[18px] leading-none font-semibold text-foreground">
                {firstWord(task.name)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function firstWord(name: string) {
  const word = name.trim().split(/\s+/)[0];
  return word || "Untitled";
}

function pairsOverlap(list: Body[], size: number) {
  const min = size * CONTACT - 0.5;
  for (let index = 0; index < list.length; index += 1) {
    for (let other = index + 1; other < list.length; other += 1) {
      const dx = list[other].x - list[index].x;
      const dy = list[other].y - list[index].y;
      if (dx * dx + dy * dy < min * min) {
        return true;
      }
    }
  }
  return false;
}

function supported(body: Body, list: Body[], size: number, floorY: number) {
  const min = size * CONTACT;
  if (body.y >= floorY - 2 && !overlapsAny(body, list, min)) {
    return true;
  }

  const under = list.filter((other) => {
    if (other === body) {
      return false;
    }

    const dx = other.x - body.x;
    const dy = other.y - body.y;
    const distance = Math.hypot(dx, dy);
    return dy > min * 0.25 && distance <= min * 1.08 && Math.abs(dx) < min * 0.96;
  });
  const left = under.some((other) => other.x < body.x - min * 0.12);
  const right = under.some((other) => other.x > body.x + min * 0.12);
  return left && right;
}

function overlapsAny(body: Body, list: Body[], min: number) {
  return list.some((other) => {
    if (other === body) {
      return false;
    }
    const dx = other.x - body.x;
    const dy = other.y - body.y;
    return dx * dx + dy * dy < (min - 0.5) * (min - 0.5);
  });
}

function seatInPocket(body: Body, list: Body[], size: number, bounds: Bounds) {
  if (body.dragging || keepsBounce(body) || Math.hypot(body.vx, body.vy) > 1.2) {
    return;
  }

  const min = size * CONTACT;
  let left: Body | null = null;
  let right: Body | null = null;
  for (const other of list) {
    if (other === body || other.y <= body.y + 4) {
      continue;
    }
    if (other.x < body.x && (!left || other.x > left.x)) {
      left = other;
    }
    if (other.x > body.x && (!right || other.x < right.x)) {
      right = other;
    }
  }

  if (!left || !right) {
    return;
  }

  const span = right.x - left.x;
  if (span <= min * 0.2 || span >= min * 2) {
    return;
  }

  const mid = (left.x + right.x) / 2;
  body.x += clamp((mid - body.x) * 0.18, -2, 2);
  const half = Math.min(Math.abs(body.x - left.x), Math.abs(right.x - body.x), min - 0.5);
  const pocket = Math.min(left.y, right.y) - Math.sqrt(min * min - half * half);
  if (pocket >= bounds.minY && body.y > pocket) {
    body.y -= Math.min(body.y - pocket, 3);
    if (body.vy > 0) {
      body.vy = 0;
    }
  }
}

function liftCrowded(list: Body[], size: number, bounds: Bounds) {
  const min = size * CONTACT;
  for (const body of list) {
    if (body.dragging || keepsBounce(body) || Math.hypot(body.vx, body.vy) > 1.2) {
      continue;
    }

    const hits = list.filter((other) => {
      if (other === body) {
        return false;
      }
      return Math.hypot(other.x - body.x, other.y - body.y) < min - 0.25;
    });
    const left = hits.some((other) => other.x < body.x - 4);
    const right = hits.some((other) => other.x > body.x + 4);
    if (!left || !right) {
      continue;
    }

    const stay = hits.reduce((closest, other) =>
      Math.abs(other.x - body.x) < Math.abs(closest.x - body.x) ? other : closest,
    );
    const horizontal = Math.min(Math.abs(body.x - stay.x), min - 0.5);
    const targetY = stay.y - Math.sqrt(min * min - horizontal * horizontal);
    if (targetY < bounds.minY || body.y <= targetY) {
      continue;
    }

    body.y -= Math.min(body.y - targetY, 3);
    if (body.vy > 0) {
      body.vy = 0;
    }
  }
}

function unwedge(a: Body, b: Body, size: number, bounds: Bounds) {
  if (a.dragging || b.dragging || keepsBounce(a) || keepsBounce(b)) {
    return;
  }

  if (Math.hypot(a.vx, a.vy) > 1.2 || Math.hypot(b.vx, b.vy) > 1.2) {
    return;
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || 0.01;
  const min = size * CONTACT;
  if (distance >= min - 0.25) {
    return;
  }

  const rise = a.y < b.y - 0.5 ? a : b.y < a.y - 0.5 ? b : null;
  if (!rise) {
    return;
  }

  const stay = rise === a ? b : a;
  const horizontal = Math.min(Math.abs(rise.x - stay.x), min - 0.5);
  const targetY = stay.y - Math.sqrt(min * min - horizontal * horizontal);
  if (targetY < bounds.minY || rise.y <= targetY) {
    return;
  }

  rise.y -= Math.min(rise.y - targetY, 3);
  if (rise.vy > 0) {
    rise.vy = 0;
  }
}

function rollOffCrown(body: Body, list: Body[], size: number, floorY: number) {
  if (body.y >= floorY - 2) {
    return;
  }

  const carriers = list.filter((other) => {
    if (other === body) {
      return false;
    }

    const dx = Math.abs(other.x - body.x);
    const dy = other.y - body.y;
    return dy > size * 0.3 && dy < size * CONTACT * 1.2 && dx < size * 0.22;
  });

  if (carriers.length !== 1) {
    return;
  }

  const dx = body.x - carriers[0].x;
  const direction = Math.abs(dx) > 0.5 ? Math.sign(dx) : body.id > carriers[0].id ? 1 : -1;
  body.vx += direction * 0.06;
}

function bounceApart(a: Body, b: Body, size: number, bounds: Bounds, pass: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || 0.01;
  const min = size * CONTACT;
  if (distance >= min) {
    return;
  }

  const nx = dx / distance;
  const ny = dy / distance;
  const overlap = min - distance;

  if (a.dragging && !b.dragging) {
    separateSolid(b, a, nx, ny, overlap, bounds);
    return;
  }

  if (b.dragging && !a.dragging) {
    separateSolid(a, b, -nx, -ny, overlap, bounds);
    return;
  }

  const pushA = roomAlong(a, -nx, -ny, bounds);
  const pushB = roomAlong(b, nx, ny, bounds);
  let shareA = Math.min(overlap / 2, pushA);
  let shareB = Math.min(overlap - shareA, pushB);
  const remain = overlap - shareA - shareB;
  if (remain > 0) {
    const extraA = Math.min(remain, pushA - shareA);
    shareA += extraA;
    shareB += Math.min(remain - extraA, pushB - shareB);
  }

  a.x -= nx * shareA;
  a.y -= ny * shareA;
  b.x += nx * shareB;
  b.y += ny * shareB;

  const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  const lively = (stillLively(a) && a.wasAirborne) || (stillLively(b) && b.wasAirborne);
  if (pass === 0 && closing > 0.2) {
    const index = Math.min(2, Math.max(stillLively(a) ? a.bounces : 0, stillLively(b) ? b.bounces : 0));
    const restitution = lively ? [0.5, 0.38, 0.28][index] : 0.4;
    const minLeave = lively ? [5.2, 3.6, 2.4][index] : 0;
    const approach = Math.max(closing, 0);
    const leave = Math.max(approach * restitution, minLeave);
    const impulse = (approach + leave) / 2;
    a.vx -= impulse * nx;
    a.vy -= impulse * ny;
    b.vx += impulse * nx;
    b.vy += impulse * ny;
    const tangent = (a.vx - b.vx) * -ny + (a.vy - b.vy) * nx;
    a.va += tangent * 0.04;
    b.va -= tangent * 0.04;
    countBounce(a);
    countBounce(b);
  }
}

function separateSolid(free: Body, held: Body, nx: number, ny: number, overlap: number, bounds: Bounds) {
  const room = roomAlong(free, nx, ny, bounds);
  const move = Math.min(overlap, room);
  free.x += nx * move;
  free.y += ny * move;

  const push = (held.vx - free.vx) * nx + (held.vy - free.vy) * ny;
  if (move > 0 && push > 0) {
    const outward = free.vx * nx + free.vy * ny;
    const nudge = Math.min(3, Math.max(outward, 1.2));
    if (outward < nudge) {
      free.vx += nx * (nudge - outward);
      free.vy += ny * (nudge - outward);
    }
  }

  const leftover = overlap - move;
  if (leftover <= 0) {
    return;
  }

  const step = Math.min(leftover, DRAG_SPEED);
  held.x -= nx * step;
  held.y -= ny * step;
  keepInside(held, bounds);
  const into = held.vx * nx + held.vy * ny;
  if (into > 0) {
    held.vx -= into * nx;
    held.vy -= into * ny;
  }
}

function roomAlong(body: Body, nx: number, ny: number, bounds: Bounds) {
  let room = Number.POSITIVE_INFINITY;
  if (nx > 0.001) {
    room = Math.min(room, (bounds.maxX - body.x) / nx);
  } else if (nx < -0.001) {
    room = Math.min(room, (bounds.minX - body.x) / nx);
  }
  if (ny > 0.001) {
    room = Math.min(room, (bounds.maxY - body.y) / ny);
  } else if (ny < -0.001) {
    room = Math.min(room, (bounds.minY - body.y) / ny);
  }
  return Math.max(0, room);
}

function keepInside(body: Body, bounds: Bounds) {
  if (body.x < bounds.minX) {
    body.x = bounds.minX;
    if (body.vx < 0) {
      body.vx = Math.abs(body.vx) * 0.45;
    }
  } else if (body.x > bounds.maxX) {
    body.x = bounds.maxX;
    if (body.vx > 0) {
      body.vx = -Math.abs(body.vx) * 0.45;
    }
  }

  if (body.y < bounds.minY) {
    body.y = bounds.minY;
    if (body.vy < 0) {
      body.vy = Math.abs(body.vy) * 0.45;
    }
  } else   if (body.y > bounds.maxY) {
    body.y = bounds.maxY;
    const lively = stillLively(body) && body.wasAirborne;
    if (lively && body.vy > 0) {
      const index = Math.min(2, body.bounces);
      const rebound = [5.2, 3.6, 2.4][index];
      body.vy = -Math.max(rebound, body.vy * [0.5, 0.38, 0.28][index]);
      countBounce(body);
    } else if (body.vy > 1.15) {
      body.vy = -body.vy * 0.5;
    } else if (body.vy > 0) {
      body.vy = 0;
    }
    body.vx *= lively ? 0.98 : 0.94;
  }
}

type Bounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

function settleTouch(a: Body, b: Body, size: number) {
  if (a.dragging || b.dragging || stillLively(a) || stillLively(b)) {
    return;
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || 0.01;
  const min = size * CONTACT;
  const slack = distance - min;
  if (slack <= 0.4 || slack > size * 0.2) {
    return;
  }

  const speed = Math.hypot(a.vx - b.vx, a.vy - b.vy);
  if (speed > 1.1) {
    return;
  }

  const nx = dx / distance;
  const ny = dy / distance;
  const step = slack * 0.4;
  a.x += nx * step;
  a.y += ny * step;
  b.x -= nx * step;
  b.y -= ny * step;
}
