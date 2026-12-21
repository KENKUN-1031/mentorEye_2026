"use client";

import { useEffect, useRef } from "react";

/** Follow the visible area when mobile browser chrome or the keyboard changes. */
export function useScreenViewport() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    const update = () => {
      if (!ref.current || (viewport && viewport.scale !== 1)) return;
      ref.current.style.setProperty("--screen-height", `${viewport?.height ?? window.innerHeight}px`);
      ref.current.style.setProperty("--screen-top", `${viewport?.offsetTop ?? 0}px`);
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return ref;
}
