import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../hooks/useInView.js';

/**
 * Cards standing on a ring that turns, seen from outside: React Bits' Circular Carousel (the "cylinder" shape),
 * cut down to what this page uses and changed to hold our own cards instead of photographs.
 *
 * The cards rise into place, the ring drifts by itself, waits under the pointer, can be dragged or swiped
 * (and keeps some of the throw), settles on a card, leans a little towards the pointer, and turns a
 * clicked card to the front. Arrow keys step through it.
 */
const TILT = -5;
const PERSPECTIVE = 2500;
const DRAG_THRESHOLD = 5;
const SPRING = 118;
const SETTLE_SPEED = 9;
const INTRO_MS = 1400;
const MOMENTUM = 0.6;
const PARALLAX = 0.3;
const STRETCH = 0.5;
const DEPTH_FADE = 0.4;
const TO_RAD = Math.PI / 180;
/** A short list goes round more than once, so the ring is never half empty. */
const MIN_CARDS = 10;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const wrap = (degrees) => ((((degrees + 180) % 360) + 360) % 360) - 180;
const easeOutQuint = (t) => 1 - (1 - t) ** 5;

function rotateX([x, y, z], degrees) {
  const c = Math.cos(degrees * TO_RAD);
  const s = Math.sin(degrees * TO_RAD);
  return [x, y * c - z * s, y * s + z * c];
}

function rotateY([x, y, z], degrees) {
  const c = Math.cos(degrees * TO_RAD);
  const s = Math.sin(degrees * TO_RAD);
  return [x * c + z * s, y, -x * s + z * c];
}

export default function CircularCarousel({ items, renderItem, label, cardWidth = 280, cardHeight = 292, gap = 25, speed = 14 }) {
  const cards = useMemo(
    () => Array.from({ length: Math.ceil(MIN_CARDS / items.length) * items.length }, (_, index) => items[index % items.length]),
    [items],
  );
  const count = cards.length;
  const step = 360 / count;
  const radius = (cardWidth + gap) / (2 * Math.sin(Math.PI / count));

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const cameraRef = useRef(null);
  const ringRef = useRef(null);
  const cardRefs = useRef([]);
  const wakeRef = useRef(() => {});
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    angle: 0,
    velocity: 0,
    target: null,
    dir: -1,
    press: null,
    drag: false,
    hover: false,
    pointer: { inside: false, x: 0, y: 0 },
    yaw: 0,
    pitch: 0,
    intro: null,
    introDone: false,
    holdUntil: 0,
    suppressClick: false,
    wheelTimer: 0,
    fit: 1,
    drop: 0,
    last: 0,
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const camera = cameraRef.current;
    const ring = ringRef.current;
    const state = stateRef.current;
    const still = prefersReducedMotion();
    let raf = 0;
    let visible = true;

    const nearest = (angle) => Math.round(angle / step) * step;

    // Scales the ring so the whole turn fits the box, and centres it.
    const measure = () => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const corners = [
        [-cardWidth / 2, -cardHeight / 2],
        [cardWidth / 2, -cardHeight / 2],
        [-cardWidth / 2, cardHeight / 2],
        [cardWidth / 2, cardHeight / 2],
      ];
      let [minX, maxX, minY, maxY] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let a = -180; a <= 180; a += 7.5) {
        for (const [cx, cy] of corners) {
          const p = rotateX(rotateY([cx, cy, radius], a), TILT);
          const z = p[2] - radius;
          if (z >= PERSPECTIVE * 0.95) continue;
          const k = PERSPECTIVE / (PERSPECTIVE - z);
          minX = Math.min(minX, p[0] * k);
          maxX = Math.max(maxX, p[0] * k);
          minY = Math.min(minY, p[1] * k);
          maxY = Math.max(maxY, p[1] * k);
        }
      }
      const fit = Math.min(1, (rect.width * 0.98) / Math.max(maxX - minX, 1), (rect.height * 0.94) / Math.max(maxY - minY, 1));
      state.fit = fit;
      state.drop = (rect.height / fit) * 0.55 + cardHeight;
      stage.style.perspective = `${PERSPECTIVE}px`;
      stage.style.transform = `translate3d(0, ${-((minY + maxY) / 2) * fit}px, 0) scale(${fit})`;
    };

    const advance = (dt, now) => {
      if (!state.introDone) {
        if (!state.intro) {
          if (still) state.introDone = true;
          else state.intro = { start: now };
        }
        if (state.intro && now - state.intro.start >= INTRO_MS) {
          state.intro = null;
          state.introDone = true;
        }
      }

      const paused = state.hover || state.drag || now < state.holdUntil;
      const cruise = !still && !paused && !state.intro ? speed * state.dir : 0;
      let busy = Boolean(state.intro) || state.drag;

      if (state.drag || state.intro) {
        if (!state.drag) state.velocity = 0;
      } else if (state.target !== null) {
        // A critically damped spring carries the ring to the chosen card.
        let remaining = dt;
        const damping = 2 * Math.sqrt(SPRING);
        while (remaining > 0) {
          const h = Math.min(remaining, 1 / 240);
          state.velocity += (SPRING * (state.target - state.angle) - damping * state.velocity) * h;
          state.angle += state.velocity * h;
          remaining -= h;
        }
        if (Math.abs(state.target - state.angle) < 0.004 && Math.abs(state.velocity) < 0.03) {
          state.angle = state.target;
          state.velocity = 0;
          state.target = null;
        }
        busy = true;
      } else {
        const tau = 0.18 + MOMENTUM * 1.5;
        state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / tau));
        state.angle += state.velocity * dt;
        if (cruise === 0 && Math.abs(state.velocity) < SETTLE_SPEED) state.target = nearest(state.angle);
        busy = busy || cruise !== 0 || Math.abs(state.velocity) > 0.01 || state.target !== null;
      }
      if (now < state.holdUntil) busy = true;

      const ease = 1 - Math.exp(-dt / 0.35);
      const aimYaw = state.pointer.inside && !still ? state.pointer.x * PARALLAX * 9 : 0;
      const aimPitch = state.pointer.inside && !still ? -state.pointer.y * PARALLAX * 6 : 0;
      state.yaw += (aimYaw - state.yaw) * ease;
      state.pitch += (aimPitch - state.pitch) * ease;
      return busy || Math.abs(aimYaw - state.yaw) > 0.01 || Math.abs(aimPitch - state.pitch) > 0.01;
    };

    const render = (now) => {
      const elapsed = state.intro ? now - state.intro.start : 0;
      // The ring widens a little when it is thrown fast.
      const swell = still ? 1 : 1 + STRETCH * 0.12 * Math.min(1, Math.abs(state.velocity) / 420);
      const R = radius * swell;
      camera.style.transform = `translate3d(0, 0, ${-R}px) rotateX(${TILT + state.pitch}deg) rotateY(${state.yaw}deg)`;
      ring.style.transform = `rotateY(${state.angle}deg)`;

      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const base = index * step;
        const world = wrap(base + state.angle);
        let transform = `rotateY(${base}deg) translateZ(${R}px)`;
        if (state.intro) {
          // Each card rises from below, the ones in front first.
          const delay = (Math.abs(world) / 180) * 480;
          const lift = (1 - easeOutQuint(clamp((elapsed - delay) / 900, 0, 1))) * state.drop;
          if (lift) transform += ` translateY(${lift}px)`;
        }
        card.style.transform = transform;
        // Cards turning away sink into the page colour.
        const facing = Math.cos(world * TO_RAD);
        card.style.setProperty('--orbit-depth', (DEPTH_FADE * ((1 - facing) / 2) ** 1.25).toFixed(3));
      });
    };

    const frame = (now) => {
      raf = 0;
      const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60;
      state.last = now;
      const busy = advance(dt, now);
      render(now);
      if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
      else state.last = 0;
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      state.last = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : wake());

    const resize = new ResizeObserver(() => {
      measure();
      wake();
    });
    resize.observe(root);

    // The ring only runs, and only plays its entrance, while it is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else stop();
    });
    io.observe(root);

    // A sideways swipe on a trackpad turns the ring; an up-and-down scroll is left to the page.
    const onWheel = (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const perPixel = 180 / (Math.PI * radius * state.fit);
      state.target = null;
      state.angle -= event.deltaX * perPixel;
      state.velocity = -event.deltaX * perPixel * 30;
      state.holdUntil = performance.now() + 1600;
      clearTimeout(state.wheelTimer);
      state.wheelTimer = setTimeout(() => {
        state.target = nearest(state.angle + state.velocity * 0.12);
        wake();
      }, 140);
      wake();
    };
    root.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('visibilitychange', onVisibility);

    measure();
    render(performance.now());
    root.dataset.ready = '';
    wake();

    return () => {
      stop();
      resize.disconnect();
      io.disconnect();
      clearTimeout(state.wheelTimer);
      root.removeEventListener('wheel', onWheel);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [cardWidth, cardHeight, radius, step, speed]);

  const hold = () => {
    stateRef.current.holdUntil = performance.now() + 2800;
    wakeRef.current();
  };

  function focusIndex(index) {
    const state = stateRef.current;
    const target = -index * step;
    // The nearest way round.
    state.target = target + 360 * Math.round((state.angle - target) / 360);
    hold();
  }

  function stepBy(delta) {
    const state = stateRef.current;
    state.target = (state.target ?? Math.round(state.angle / step) * step) - delta * step;
    hold();
  }

  function handlePointerDown(event) {
    const state = stateRef.current;
    state.suppressClick = false;
    if (event.button !== 0) return;
    state.press = { id: event.pointerId, x: event.clientX, y: event.clientY, angle: state.angle, moved: false, origin: 0, samples: [{ time: performance.now(), angle: state.angle }] };
  }

  function handlePointerMove(event) {
    const state = stateRef.current;
    if (event.pointerType === 'mouse') {
      const rect = rootRef.current.getBoundingClientRect();
      state.pointer.inside = true;
      state.pointer.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      state.pointer.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    }
    const press = state.press;
    if (!press || press.id !== event.pointerId) return wakeRef.current();

    const delta = event.clientX - press.x;
    if (!press.moved) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return undefined;
      // A finger moving mostly up or down is scrolling the page, not turning the ring.
      if (Math.abs(event.clientY - press.y) > Math.abs(delta) * 1.2 && event.pointerType !== 'mouse') {
        state.press = null;
        return undefined;
      }
      press.moved = true;
      press.origin = delta;
      state.drag = true;
      state.target = null;
      state.velocity = 0;
      setDragging(true);
      rootRef.current.setPointerCapture?.(event.pointerId);
    }
    state.angle = press.angle + ((delta - press.origin) * 180) / (Math.PI * radius * state.fit);
    const now = performance.now();
    press.samples.push({ time: now, angle: state.angle });
    while (press.samples.length > 2 && now - press.samples[0].time > 110) press.samples.shift();
    return wakeRef.current();
  }

  function releasePointer(event) {
    const state = stateRef.current;
    const press = state.press;
    if (!press || press.id !== event.pointerId) return;
    state.press = null;
    if (!press.moved) return;
    state.drag = false;
    state.suppressClick = true;
    setDragging(false);
    // The speed of the last tenth of a second is the throw.
    const first = press.samples[0];
    const last = press.samples.at(-1);
    const span = (last.time - first.time) / 1000;
    state.velocity = span > 0.008 ? clamp((last.angle - first.angle) / span, -1400, 1400) : 0;
    if (Math.abs(state.velocity) > 60) state.dir = Math.sign(state.velocity);
    wakeRef.current();
  }

  function handleClick(event) {
    const state = stateRef.current;
    if (state.suppressClick) {
      state.suppressClick = false;
      return;
    }
    const card = event.target.closest?.('[data-ring-index]');
    if (card) focusIndex(Number(card.dataset.ringIndex));
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') stepBy(1);
    else if (event.key === 'ArrowLeft') stepBy(-1);
    else return;
    event.preventDefault();
  }

  const box = { left: -cardWidth / 2, top: -cardHeight / 2, width: cardWidth, height: cardHeight };

  return (
    <div
      ref={rootRef}
      className="orbit"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return;
        stateRef.current.hover = true;
        wakeRef.current();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          stateRef.current.hover = false;
          stateRef.current.pointer.inside = false;
        }
        wakeRef.current();
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div ref={stageRef} className="orbit__stage">
        <div ref={cameraRef} className="orbit__camera">
          <div ref={ringRef} className="orbit__turn">
            {cards.map((item, index) => (
              <div
                key={index}
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                className="orbit__card"
                data-ring-index={index}
                // The later times round are only for the eye.
                aria-hidden={index >= items.length || undefined}
              >
                <div className="orbit__side" style={box}>
                  {renderItem(item, index % items.length)}
                  <span className="orbit__shade" />
                </div>
                {/* The back of the card, seen through the gaps on the far side of the ring. */}
                <div className="orbit__side orbit__side--back" style={box} aria-hidden="true">
                  <span className="orbit__shade" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
