"use client";

import { useEffect, useRef, useState } from "react";
import { BallFace } from "@/components/ball-face";
import { motionReduced } from "@/lib/preferences";
import type { SavedTask } from "@/lib/saved-tasks";

const BALL_RATIO = 0.38;
const CONTACT = 1;
const DRAG_SPEED = 10;
const GRAVITY = 0.35;
const REST_SPEED = 0.5;
const SEPARATE_PASSES = 10;
const MAX_BOUNCES = 3;
// Below this impact speed, treat the floor bounce sequence as finished.
const MIN_BOUNCE_SPEED = 1.15;
const BOUNCE_DAMP = [0.52, 0.36, 0.22];
const BALL_RESTITUTION = 0.78;
const DRAG_KNOCK = 1.15;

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
  live: boolean;
  wasAirborne: boolean;
  dragging: boolean;
  moved: boolean;
  sleeping: boolean;
  layer: number;
  pointerId: number | null;
  grabX: number;
  grabY: number;
};

type Bounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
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
  body.live = false;
  body.wasAirborne = false;
  body.sleeping = false;
  body.layer = body.layer || 1;
}

function wake(body: Body) {
  body.sleeping = false;
}

function stillLively(body: Body) {
  return body.live && body.bounces < MAX_BOUNCES;
}

function endBounce(body: Body) {
  body.live = false;
  body.wasAirborne = false;
}

// Floor hits only. Rebound decays with impact speed — no forced upward kick.
function bounceOffFloor(body: Body) {
  if (!body.live) {
    body.vy = 0;
    return;
  }

  const impact = Math.max(body.vy, 0);
  if (!body.wasAirborne || impact < MIN_BOUNCE_SPEED || body.bounces >= MAX_BOUNCES) {
    body.vy = 0;
    endBounce(body);
    return;
  }

  body.bounces += 1;
  const damp = BOUNCE_DAMP[Math.min(BOUNCE_DAMP.length - 1, body.bounces - 1)];
  const rebound = impact * damp;
  body.wasAirborne = false;

  if (body.bounces >= MAX_BOUNCES || rebound < MIN_BOUNCE_SPEED) {
    body.vy = 0;
    endBounce(body);
    return;
  }

  body.vy = -rebound;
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

function freezeBody(body: Body) {
  body.vx = 0;
  body.vy = 0;
  body.va = 0;
  body.angle = body.restAngle;
  body.sleeping = true;
  body.live = false;
}

function onFloor(body: Body, floorY: number) {
  return body.y >= floorY - 2;
}

function restsOn(body: Body, other: Body, size: number) {
  const min = size * CONTACT;
  const dx = other.x - body.x;
  const dy = other.y - body.y;
  const distance = Math.hypot(dx, dy);
  // other must be meaningfully below and near contact
  return dy > min * 0.2 && distance <= min * 1.08 && Math.abs(dx) < min * 0.95;
}

// Near-centered seat on another ball's crown (tighter than restsOn).
function onCrown(body: Body, other: Body, size: number) {
  const min = size * CONTACT;
  const dx = other.x - body.x;
  const dy = other.y - body.y;
  const distance = Math.hypot(dx, dy);
  return dy > min * 0.12 && distance <= min * 1.12 && Math.abs(dx) < min * 0.55;
}

function carriersBelow(body: Body, list: Body[], size: number) {
  return list.filter((other) => other !== body && restsOn(body, other, size));
}

function singleCrownCarrier(body: Body, list: Body[], size: number) {
  const under = carriersBelow(body, list, size);
  if (under.length === 1) {
    return under[0];
  }
  if (under.length !== 0) {
    return null;
  }
  // restsOn can miss a near-perfect stack held only by separation — catch those.
  const crowns = list.filter((other) => other !== body && onCrown(body, other, size));
  return crowns.length === 1 ? crowns[0] : null;
}

// Pocket between two lower balls is stable; a single crown contact is not.
function inStablePocket(body: Body, list: Body[], size: number) {
  const under = carriersBelow(body, list, size);
  if (under.length < 2) {
    return false;
  }
  const left = under.some((other) => other.x < body.x - size * 0.12);
  const right = under.some((other) => other.x > body.x + size * 0.12);
  return left && right;
}

function isUnstablePerch(body: Body, list: Body[], size: number, floorY: number) {
  if (onFloor(body, floorY) || inStablePocket(body, list, size)) {
    return false;
  }
  return singleCrownCarrier(body, list, size) !== null;
}

function tipDirection(body: Body, carrier: Body) {
  const dir = Math.sign(body.x - carrier.x);
  if (dir !== 0) {
    return dir;
  }
  return body.id > carrier.id ? 1 : -1;
}

function rollOffUnstable(body: Body, list: Body[], size: number, floorY: number) {
  if (body.dragging || !isUnstablePerch(body, list, size, floorY)) {
    return false;
  }

  const carrier = singleCrownCarrier(body, list, size);
  if (!carrier) {
    return false;
  }
  const dir = tipDirection(body, carrier);

  // Hard tip: keep shoving sideways so multi-pass separation can't re-center.
  body.vx = dir * Math.max(Math.abs(body.vx), 2.6);
  body.x += dir * Math.max(6, size * 0.09);
  body.vy = Math.min(body.vy, 0.4);
  wake(body);
  return true;
}

// Stable enough to freeze: floor or a two-ball pocket only.
function isStablySettled(body: Body, list: Body[], size: number, floorY: number) {
  return onFloor(body, floorY) || inStablePocket(body, list, size);
}

// Supported only if on the floor or stacked on balls that reach the floor.
function isSupported(
  body: Body,
  list: Body[],
  size: number,
  floorY: number,
  seen = new Set<string>(),
): boolean {
  if (onFloor(body, floorY)) {
    return true;
  }
  if (seen.has(body.id)) {
    return false;
  }
  seen.add(body.id);

  return list.some(
    (other) =>
      other !== body &&
      restsOn(body, other, size) &&
      isSupported(other, list, size, floorY, seen),
  );
}

function canSleep(body: Body, list: Body[], size: number, floorY: number) {
  if (body.dragging) {
    return false;
  }
  // Floor or two-ball pocket only — never freeze on one ball's crown.
  if (!isStablySettled(body, list, size, floorY)) {
    return false;
  }
  // Safety valve: even a "live" ball may sleep once it has almost no energy left.
  if (stillLively(body) && Math.hypot(body.vx, body.vy) >= MIN_BOUNCE_SPEED) {
    return false;
  }
  return Math.hypot(body.vx, body.vy) < REST_SPEED && Math.abs(body.va) < 0.2;
}

function keepInside(body: Body, bounds: Bounds) {
  if (body.x < bounds.minX) {
    body.x = bounds.minX;
    if (body.vx < 0) {
      body.vx = -body.vx * 0.3;
    }
  } else if (body.x > bounds.maxX) {
    body.x = bounds.maxX;
    if (body.vx > 0) {
      body.vx = -body.vx * 0.3;
    }
  }

  if (body.y < bounds.minY) {
    body.y = bounds.minY;
    if (body.vy < 0) {
      body.vy = -body.vy * 0.3;
    }
  } else if (body.y > bounds.maxY) {
    body.y = bounds.maxY;
    if (body.vy > 0) {
      bounceOffFloor(body);
    } else {
      body.vy = 0;
    }
    body.vx *= 0.9;
  }
}

function closingSpeed(a: Body, b: Body, nx: number, ny: number) {
  return (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
}

function pairOverlap(a: Body, b: Body, min: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || 0.001;
  return { dx, dy, distance, overlap: min - distance };
}

function pushApart(a: Body, b: Body, nx: number, ny: number, overlap: number) {
  a.x -= nx * (overlap / 2);
  a.y -= ny * (overlap / 2);
  b.x += nx * (overlap / 2);
  b.y += ny * (overlap / 2);
}

// Equal-mass spring using a captured closing speed (before position fix).
function bounceOffBall(
  a: Body,
  b: Body,
  nx: number,
  ny: number,
  closing: number,
  restitution = BALL_RESTITUTION,
) {
  if (closing <= 0) {
    return;
  }

  const impulse = (closing * (1 + restitution)) / 2;
  a.vx -= impulse * nx;
  a.vy -= impulse * ny;
  b.vx += impulse * nx;
  b.vy += impulse * ny;

  const tx = -ny;
  const ty = nx;
  const tangent = (a.vx - b.vx) * tx + (a.vy - b.vy) * ty;
  a.vx -= tangent * 0.12 * tx;
  a.vy -= tangent * 0.12 * ty;
  b.vx += tangent * 0.12 * tx;
  b.vy += tangent * 0.12 * ty;
  a.va += tangent * 0.05;
  b.va -= tangent * 0.05;
}

function separatePair(a: Body, b: Body, size: number, bounds: Bounds, pass: number) {
  const min = size * CONTACT;
  const { distance, overlap } = pairOverlap(a, b, min);
  if (overlap <= 0) {
    return;
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let nx = dx / distance;
  let ny = dy / distance;

  // Near-vertical single-crown contact (not a pocket ~30° seat): slide the top off.
  const crownStack = Math.abs(nx) < 0.32 && Math.abs(ny) > 0.85;
  if (crownStack && !a.dragging && !b.dragging) {
    const upper = a.y < b.y ? a : b;
    const lower = upper === a ? b : a;
    const tip = tipDirection(upper, lower);
    if (pass === 0) {
      // First pass: hard shove so the stack can't settle.
      wake(upper);
      wake(lower);
      upper.x += tip * Math.max(overlap * 1.1, size * 0.07);
      upper.vx = tip * Math.max(Math.abs(upper.vx), 2.4);
      upper.vy = Math.min(upper.vy, 0.5);
      const gapX = upper.x - lower.x;
      const gapY = upper.y - lower.y;
      const gap = Math.hypot(gapX, gapY) || 0.001;
      const leftover = min - gap;
      if (leftover > 0) {
        upper.x += (gapX / gap) * leftover;
        upper.y += (gapY / gap) * leftover;
      }
      keepInside(a, bounds);
      keepInside(b, bounds);
      return;
    }
    // Later passes: keep the contact normal tipped sideways, never vertical.
    const tipped = tip * 0.85;
    const vertical = Math.sign(ny) * Math.sqrt(Math.max(0.05, 1 - tipped * tipped));
    if (upper === b) {
      nx = tipped;
      ny = vertical;
    } else {
      nx = -tipped;
      ny = -vertical;
    }
  }

  const closing = closingSpeed(a, b, nx, ny);
  const applyBounce = pass === 0;

  // Sleeping contacts: still separate real overlaps so piles can't sink together.
  if (a.sleeping && b.sleeping && !a.dragging && !b.dragging) {
    if (overlap < 0.75) {
      return;
    }
    pushApart(a, b, nx, ny, overlap);
    keepInside(a, bounds);
    keepInside(b, bounds);
    return;
  }

  if (a.dragging !== b.dragging) {
    const held = a.dragging ? a : b;
    const free = a.dragging ? b : a;
    // Normal must point from held -> free so free is ejected away from the drag.
    const sign = a.dragging ? 1 : -1;
    const hx = nx * sign;
    const hy = ny * sign;

    wake(free);
    free.x += hx * overlap;
    free.y += hy * overlap;
    keepInside(free, bounds);

    // If still overlapping (free hit a wall/other constraint), push the dragged ball out.
    const dx2 = free.x - held.x;
    const dy2 = free.y - held.y;
    const dist2 = Math.hypot(dx2, dy2) || 0.001;
    const left = min - dist2;
    if (left > 0) {
      held.x -= (dx2 / dist2) * left;
      held.y -= (dy2 / dist2) * left;
      keepInside(held, bounds);
    }

    if (applyBounce) {
      // Knock uses the drag ball's actual shove into the free ball.
      const into = Math.max(0, held.vx * hx + held.vy * hy);
      if (into > 0.15 || closing > 0.15) {
        const strike = Math.max(into, closing);
        free.vx += held.vx * DRAG_KNOCK + hx * strike * BALL_RESTITUTION;
        free.vy += held.vy * DRAG_KNOCK + hy * strike * BALL_RESTITUTION;
        free.va += (held.vx * -hy + held.vy * hx) * 0.1;
        free.live = true;
        free.bounces = 0;
        free.wasAirborne = true;
        free.sleeping = false;
      }
    }
    return;
  }

  // Hit a sleeper: wake and spring apart on any approaching contact.
  if (a.sleeping !== b.sleeping) {
    const mover = a.sleeping ? b : a;
    wake(a.sleeping ? a : b);
    pushApart(a, b, nx, ny, overlap);
    if (applyBounce && closing > 0) {
      const strike = Math.max(closing, stillLively(mover) ? 1.2 : 0.7);
      bounceOffBall(a, b, nx, ny, strike, BALL_RESTITUTION);
    }
    keepInside(a, bounds);
    keepInside(b, bounds);
    return;
  }

  pushApart(a, b, nx, ny, overlap);
  if (applyBounce && closing > 0) {
    const boost = stillLively(a) || stillLively(b) ? BALL_RESTITUTION : BALL_RESTITUTION * 0.85;
    bounceOffBall(a, b, nx, ny, closing, boost);
  }
  keepInside(a, bounds);
  keepInside(b, bounds);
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
  const layerSeq = useRef(1);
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

    const paintBodies = (list: Body[], size: number) => {
      for (const body of list) {
        const node = nodes.current.get(body.id);
        if (!node) {
          continue;
        }

        node.style.width = `${size}px`;
        node.style.zIndex = body.dragging
          ? String(100000 + body.layer)
          : String(body.layer);
        node.style.transform = pose(body);
      }
    };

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
        layerSeq.current += 1;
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
          live: false,
          wasAirborne: false,
          dragging: false,
          moved: false,
          sleeping: false,
          layer: layerSeq.current,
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
        node.style.zIndex = body.dragging
          ? String(100000 + body.layer)
          : String(body.layer);
        node.style.transform = pose(body);
      }

      setReady(true);
    };

    const step = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      const size = (width - 32) * BALL_RATIO;
      const bounds: Bounds = {
        minX: 16,
        maxX: width - 16 - size,
        minY: 8,
        maxY: Math.max(8, height - 12 - size),
      };
      const floorY = bounds.maxY;
      const list = [...bodies.current.values()];

      if (list.length > 0 && list.every((body) => body.sleeping && !body.dragging)) {
        const unsettled = list.filter(
          (body) =>
            !isSupported(body, list, size, floorY) ||
            isUnstablePerch(body, list, size, floorY),
        );
        if (unsettled.length === 0) {
          paintBodies(list, size);
          frame.current = 0;
          return;
        }
        for (const body of unsettled) {
          wake(body);
        }
      }

      let moving = false;

      for (const body of list) {
        ensureMotion(body);

        if (body.dragging) {
          wake(body);
          const follow = 0.55;
          body.vx = clamp((body.tx - body.x) * follow, -DRAG_SPEED, DRAG_SPEED);
          body.vy = clamp((body.ty - body.y) * follow, -DRAG_SPEED, DRAG_SPEED);
          tilt(body);
          body.x += body.vx;
          body.y += body.vy;
          keepInside(body, bounds);
          moving = true;
          continue;
        }

        if (body.sleeping) {
          // Wake if unsupported or perched unstably on one ball.
          if (
            !isSupported(body, list, size, floorY) ||
            isUnstablePerch(body, list, size, floorY)
          ) {
            wake(body);
          } else {
            freezeBody(body);
            continue;
          }
        }

        body.vy += GRAVITY;
        body.vx *= 0.99;
        rollOffUnstable(body, list, size, floorY);
        tilt(body);
        body.x += body.vx;
        body.y += body.vy;
        keepInside(body, bounds);

        // Must leave the floor before the next floor hit counts as a bounce.
        if (body.y < floorY - 6) {
          body.wasAirborne = true;
        }
        moving = true;
      }

      for (let pass = 0; pass < SEPARATE_PASSES; pass += 1) {
        for (let index = 0; index < list.length; index += 1) {
          for (let other = index + 1; other < list.length; other += 1) {
            separatePair(list[index], list[other], size, bounds, pass);
          }
        }
      }

      // After contacts resolve, tip anything still perched on one crown.
      for (const body of list) {
        if (!body.dragging && rollOffUnstable(body, list, size, floorY)) {
          moving = true;
        }
      }

      for (const body of list) {
        if (body.dragging) {
          continue;
        }
        if (canSleep(body, list, size, floorY)) {
          freezeBody(body);
        } else {
          if (body.sleeping) {
            wake(body);
          }
          moving = true;
        }
      }

      paintBodies(list, size);

      if (moving) {
        frame.current = requestAnimationFrame(step);
      } else {
        // Only freeze stably settled balls — never crown-perches or floaters.
        for (const body of list) {
          if (!body.dragging && isStablySettled(body, list, size, floorY)) {
            freezeBody(body);
          }
        }
        paintBodies(list, size);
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
      const width = element.clientWidth;
      const height = element.clientHeight;
      const size = (width - 32) * BALL_RATIO;
      const floorY = Math.max(8, height - 12 - size);
      const list = [...bodies.current.values()];
      let needsKick = false;
      for (const body of list) {
        if (!isSupported(body, list, size, floorY)) {
          wake(body);
          needsKick = true;
        }
      }
      if (needsKick) {
        kick();
      }
    });
    observer.observe(element);
    kick();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onRelease);
    window.addEventListener("pointercancel", onRelease);

    function pointToTarget(body: Body, event: PointerEvent) {
      const rect = element!.getBoundingClientRect();
      const nextSize = (rect.width - 32) * BALL_RATIO;
      body.tx = clamp(event.clientX - rect.left - nextSize / 2, 16, rect.width - 16 - nextSize);
      body.ty = clamp(
        event.clientY - rect.top - nextSize / 2,
        8,
        Math.max(8, rect.height - 12 - nextSize),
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
          wake(body);
          layerSeq.current += 1;
          body.layer = layerSeq.current;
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
          wake(body);
          if (!motionReduced()) {
            body.live = true;
            body.bounces = 0;
            body.wasAirborne = true;
          }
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
    wake(body);
    layerSeq.current += 1;
    body.layer = layerSeq.current;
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
              <span className="pointer-events-none absolute bottom-[18%] left-1/2 w-[62%] -translate-x-1/2 truncate text-center text-[length:var(--ball-label)] leading-none font-semibold text-foreground">
                {label}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
