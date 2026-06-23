import { useRef, useEffect, useCallback } from 'react';

interface SpringConfig {
  stiffness?: number; // k (spring constant)
  damping?: number;   // c (damping coefficient)
  mass?: number;      // m
}

interface Vector2D {
  x: number;
  y: number;
}

export function useSpring(config: SpringConfig = {}) {
  // Default values set for a snappy, tactile response
  const { stiffness = 300, damping = 30, mass = 1 } = config;
  
  const ref = useRef<any>(null);
  const state = useRef<{ pos: Vector2D, vel: Vector2D }>({ 
    pos: { x: 0, y: 0 }, 
    vel: { x: 0, y: 0 } 
  });
  const target = useRef<Vector2D>({ x: 0, y: 0 });
  const rafId = useRef<number | null>(null);
  const lastTime = useRef<number>(0);

  const tick = useCallback((now: number) => {
    // Cap dt at 16ms to prevent instability during frame drops
    const dt = Math.min((now - lastTime.current) / 1000, 0.016); 
    lastTime.current = now;

    const { pos, vel } = state.current;
    const dest = target.current;

    // Hooke's Law: F = -kx - cv
    // X axis
    const fSpringX = -stiffness * (pos.x - dest.x);
    const fDampingX = -damping * vel.x;
    const accX = (fSpringX + fDampingX) / mass;
    const nextVx = vel.x + accX * dt;
    const nextPx = pos.x + nextVx * dt;

    // Y axis
    const fSpringY = -stiffness * (pos.y - dest.y);
    const fDampingY = -damping * vel.y;
    const accY = (fSpringY + fDampingY) / mass;
    const nextVy = vel.y + accY * dt;
    const nextPy = pos.y + nextVy * dt;

    state.current = { 
      pos: { x: nextPx, y: nextPy }, 
      vel: { x: nextVx, y: nextVy } 
    };

    if (ref.current) {
      // Direct DOM manipulation bypassing React render bottlenecks
      ref.current.style.transform = `translate3d(${nextPx}px, ${nextPy}px, 0)`;
    }

    // Rest condition
    const isResting = 
      Math.abs(nextVx) < 0.05 && 
      Math.abs(nextVy) < 0.05 && 
      Math.abs(nextPx - dest.x) < 0.1 && 
      Math.abs(nextPy - dest.y) < 0.1;

    if (isResting) {
      state.current.pos = { x: dest.x, y: dest.y };
      state.current.vel = { x: 0, y: 0 };
      if (ref.current) {
        ref.current.style.transform = `translate3d(${dest.x}px, ${dest.y}px, 0)`;
      }
      rafId.current = null;
    } else {
      rafId.current = requestAnimationFrame(tick);
    }
  }, [stiffness, damping, mass]);

  const setTarget = useCallback((newTarget: Partial<Vector2D>) => {
    target.current = { ...target.current, ...newTarget };
    if (rafId.current === null) {
      lastTime.current = performance.now();
      rafId.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const jumpTo = useCallback((newPos: Partial<Vector2D>) => {
    target.current = { ...target.current, ...newPos };
    state.current.pos = { ...state.current.pos, ...newPos };
    state.current.vel = { x: 0, y: 0 };
    if (ref.current) {
      ref.current.style.transform = `translate3d(${state.current.pos.x}px, ${state.current.pos.y}px, 0)`;
    }
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  return { ref, setTarget, jumpTo, state };
}
