"use client";

import { useLayoutEffect, useRef } from "react";
import { isReturningToHome } from "@/components/home-scroll-memory";

const bootSequenceDuration = 2500;

// Survives client navigations but not a reload. Switching language replaces the
// <html> attributes, so the data attributes below cannot remember this alone.
let introStarted = false;

export function HomeBootController() {
  const ownsBootSequence = useRef(false);

  useLayoutEffect(() => {
    const root = document.documentElement;

    if (root.dataset.bootComplete === "true") {
      return;
    }

    if (root.dataset.bootStarted === "true" && !ownsBootSequence.current) {
      root.dataset.bootComplete = "true";
      return;
    }

    if (introStarted && !ownsBootSequence.current) {
      root.dataset.bootComplete = "true";
      return;
    }

    introStarted = true;
    root.dataset.bootStarted = "true";
    ownsBootSequence.current = true;

    // Returning from a project (back button or browser history): keep the
    // visitor's place instead of replaying the intro from the top.
    if (isReturningToHome()) {
      root.dataset.bootComplete = "true";
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.dataset.bootComplete = "true";
      return;
    }

    const previousScrollRestoration = window.history.scrollRestoration;

    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const frame = window.requestAnimationFrame(() => {
      window.scrollTo(0, 0);
    });

    const completionTimer = window.setTimeout(() => {
      root.dataset.bootComplete = "true";
    }, bootSequenceDuration);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(completionTimer);
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  return null;
}
