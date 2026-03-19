"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export default function Reveal({
  children,
  className,
  delayMs = 0,
  from = "up"
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  from?: "up" | "down" | "left" | "right" | "none";
}) {
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const style = useMemo(() => ({ transitionDelay: `${delayMs}ms` }), [delayMs]);
  const hiddenClass = useMemo(() => {
    if (from === "none") return "opacity-0";
    if (from === "down") return "opacity-0 -translate-y-4";
    if (from === "left") return "opacity-0 -translate-x-4";
    if (from === "right") return "opacity-0 translate-x-4";
    return "opacity-0 translate-y-4";
  }, [from]);

  const shownClass = useMemo(() => {
    if (from === "none") return "opacity-100";
    if (from === "left" || from === "right") return "opacity-100 translate-x-0";
    return "opacity-100 translate-y-0";
  }, [from]);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]) return;
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      style={style}
      className={[
        "transition-all duration-700 ease-out",
        isVisible ? shownClass : hiddenClass,
        className ?? ""
      ].join(" ")}
    >
      {children}
    </div>
  );
}
