"use client";

import { useEffect, useRef, useState } from "react";
import { BallFace } from "@/components/ball-face";
import type { SavedTask } from "@/lib/saved-tasks";

const BALL_RATIO = 0.38;
const CONTACT = 1;

type Body = {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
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
        bodies.current.set(task.id, {
          id: task.id,
          x: placed.x,
          y: placed.y,
          vx: 0,
          vy: 0,
          tx: placed.x,
          ty: placed.y,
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
        body.x = clamp(body.x, 16, maxX);
        body.y = clamp(body.y, 8, maxY);
        node.style.width = `${size}px`;
        node.style.zIndex = body.dragging ? "40" : String(Math.round(body.y));
        node.style.transform = `translate3d(${body.x}px, ${body.y}px, 0)`;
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
        if (body.dragging) {
          body.vx += (body.tx - body.x) * 0.16;
          body.vy += (body.ty - body.y) * 0.16;
          body.vx *= 0.78;
          body.vy *= 0.78;
          moving = true;
        } else {
          const resting =
            Math.abs(body.vx) < 0.35 &&
            Math.abs(body.vy) < 0.35 &&
            supported(body, list, size, floorY);

          if (resting) {
            body.vx = 0;
            body.vy = 0;
          } else {
            body.vy += 0.1;
            body.vx *= 0.996;
            moving = true;
            rollOffCrown(body, list, size, floorY);
          }
        }

        body.x += body.vx;
        body.y += body.vy;
        keepInside(body, bounds);
      }

      for (let pass = 0; pass < 4; pass += 1) {
        for (let index = 0; index < list.length; index += 1) {
          for (let other = index + 1; other < list.length; other += 1) {
            bounceApart(list[index], list[other], size, bounds);
          }
        }
      }

      for (let index = 0; index < list.length; index += 1) {
        for (let other = index + 1; other < list.length; other += 1) {
          settleTouch(list[index], list[other], size);
        }
      }

      for (const body of list) {
        keepInside(body, bounds);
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
        node.style.transform = `translate3d(${body.x}px, ${body.y}px, 0)`;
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
              className={`absolute top-0 left-0 aspect-square touch-none ${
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
            </button>
          </li>
        );
      })}
    </ul>
  );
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
  if (body.y >= floorY - 2) {
    return true;
  }

  const gap = size * CONTACT;
  const under = list.filter((other) => {
    if (other === body) {
      return false;
    }

    const dx = other.x - body.x;
    const dy = other.y - body.y;
    return dy > gap * 0.45 && dy < gap * 1.15 && Math.abs(dx) < gap * 0.72;
  });
  const left = under.some((other) => other.x < body.x - gap * 0.15);
  const right = under.some((other) => other.x > body.x + gap * 0.15);
  return left && right;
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

function bounceApart(a: Body, b: Body, size: number, bounds: Bounds) {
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
  if (closing > 0.35) {
    const speed = Math.hypot(a.vx, a.vy) + Math.hypot(b.vx, b.vy);
    const impulse = closing * (speed < 1.2 ? 0.35 : 0.8);
    a.vx -= impulse * nx;
    a.vy -= impulse * ny;
    b.vx += impulse * nx;
    b.vy += impulse * ny;
  }
}

function separateSolid(free: Body, held: Body, nx: number, ny: number, overlap: number, bounds: Bounds) {
  const room = roomAlong(free, nx, ny, bounds);
  const move = Math.min(overlap, room);
  free.x += nx * move;
  free.y += ny * move;

  const push = (held.vx - free.vx) * nx + (held.vy - free.vy) * ny;
  if (move > 0 && push > 0) {
    free.vx += nx * push * 0.85;
    free.vy += ny * push * 0.85;
  }

  const leftover = overlap - move;
  if (leftover <= 0) {
    return;
  }

  held.x -= nx * leftover;
  held.y -= ny * leftover;
  keepInside(held, bounds);
  const into = held.vx * nx + held.vy * ny;
  if (into > 0) {
    held.vx -= into * nx;
    held.vy -= into * ny;
  }
  held.tx = held.x;
  held.ty = held.y;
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
  } else if (body.y > bounds.maxY) {
    body.y = bounds.maxY;
    if (body.vy > 1.15) {
      body.vy = -body.vy * 0.45;
    } else if (body.vy > 0) {
      body.vy = 0;
    }
    body.vx *= 0.94;
  }
}

type Bounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

function settleTouch(a: Body, b: Body, size: number) {
  if (a.dragging || b.dragging) {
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
