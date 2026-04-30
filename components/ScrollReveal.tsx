"use client";

import { useEffect } from "react";

/**
 * Adds .is-visible to elements with .reveal when they enter the viewport.
 * Mounted once at the root layout — global behavior.
 */
export function ScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (els.length === 0) return;

    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "-50px 0px", threshold: 0.05 }
    );

    els.forEach((el) => observer.observe(el));

    // Watch for new .reveal elements injected via route changes
    const mutObserver = new MutationObserver(() => {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
        observer.observe(el);
      });
    });
    mutObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutObserver.disconnect();
    };
  }, []);

  return null;
}
