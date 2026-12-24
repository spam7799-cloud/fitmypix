"use client";

import { useEffect, type RefObject } from "react";

/**
 * Shutabug의 55ms 스태거 스크롤 리빌에서 영감을 받은 초경량 IntersectionObserver 훅.
 * - 초기 SSR HTML은 항상 opacity: 1 상태로 노출해 SEO 크롤링 및 LCP에 영향이 없음.
 * - 마운트 시 이미 뷰포트 아래쪽에 있는 `[data-reveal]` 요소만 1회 애니메이션 대기 상태로 전환.
 * - prefers-reduced-motion: reduce 환경에서는 즉시 비활성화.
 */
export function useScrollReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      return;
    }

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]")
    );
    if (targets.length === 0) return;

    const viewportH = window.innerHeight || 900;
    const toObserve: HTMLElement[] = [];

    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top > viewportH * 0.96) {
        el.setAttribute("data-reveal-state", "pending");
        toObserve.push(el);
      } else {
        el.setAttribute("data-reveal-state", "shown");
      }
    }

    if (toObserve.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal-state", "shown");
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: "0px 0px -6% 0px",
        threshold: 0.05,
      }
    );

    for (const el of toObserve) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [containerRef]);
}
