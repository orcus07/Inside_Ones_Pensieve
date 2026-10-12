"use client";

import { useEffect, useRef } from "react";

// Native listeners let a completed swipe cancel the link's synthetic click.
export function attachPaginationSwipe(element: HTMLElement, turn: (delta: number) => void) {
  let start: { id: number; x: number; y: number; time: number } | null = null;
  let suppressClickUntil = 0;
  const begin = (event: TouchEvent) => {
    start = null;
    if (event.touches.length !== 1 || (event.target as Element).closest("button,input,textarea,select")) return;
    const t = event.touches[0];
    if (t.clientX < 24 || t.clientX > window.innerWidth - 24) return;
    start = { id: t.identifier, x: t.clientX, y: t.clientY, time: Date.now() };
  };
  const move = (event: TouchEvent) => {
    if (!start) return;
    const t = event.touches[0];
    if (event.touches.length !== 1 || t.identifier !== start.id) { start = null; return; }
    const dx = Math.abs(t.clientX - start.x), dy = Math.abs(t.clientY - start.y);
    if (dy > 12 && dy > dx) start = null;
  };
  const cancel = () => { start = null; };
  const end = (event: TouchEvent) => {
    const first = start; start = null;
    if (!first || event.touches.length || Date.now() - first.time > 900) return;
    const t = Array.from(event.changedTouches).find(t => t.identifier === first.id);
    if (!t) return;
    const dx = t.clientX - first.x, dy = t.clientY - first.y;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (event.cancelable) event.preventDefault();
    suppressClickUntil = Date.now() + 400;
    turn(dx < 0 ? 1 : -1);
  };
  const click = (event: MouseEvent) => {
    if (Date.now() < suppressClickUntil) { event.preventDefault(); event.stopImmediatePropagation(); }
  };
  element.addEventListener("touchstart", begin, { passive: true });
  element.addEventListener("touchmove", move, { passive: true });
  element.addEventListener("touchend", end, { passive: false });
  element.addEventListener("touchcancel", cancel, { passive: true });
  element.addEventListener("click", click, true);
  return () => {
    element.removeEventListener("touchstart", begin);
    element.removeEventListener("touchmove", move);
    element.removeEventListener("touchend", end);
    element.removeEventListener("touchcancel", cancel);
    element.removeEventListener("click", click, true);
  };
}

export function usePaginationSwipe(page: number, total: number, goToPage: (page: number) => void) {
  const ref = useRef<HTMLUListElement>(null);
  const current = useRef({ page, total, goToPage });
  useEffect(() => { current.current = { page, total, goToPage }; }, [page, total, goToPage]);
  useEffect(() => {
    if (!ref.current) return;
    return attachPaginationSwipe(ref.current, delta => {
      const state = current.current, next = state.page + delta;
      if (next >= 1 && next <= state.total) state.goToPage(next);
    });
  }, [total]);
  return ref;
}
