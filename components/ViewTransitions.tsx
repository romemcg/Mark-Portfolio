"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

// Cross-fades between pages with the View Transitions API while the header stays in place. Browsers without it,
// reduced motion, modified clicks, downloads and in-page anchors all keep default behaviour.
export function ViewTransitions() {
  const router = useRouter(), path = usePathname();
  const done = useRef<(() => void) | null>(null);
  useEffect(() => { done.current?.(); done.current = null; }, [path]);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => unknown };
      if (!doc.startViewTransition || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.pathname === location.pathname || a.hash || !a.pathname.endsWith("/")) return;
      e.preventDefault();
      doc.startViewTransition(() => new Promise<void>((res) => {
        done.current = res; window.setTimeout(res, 700);
        router.push(a.pathname + a.search);
      }));
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);
  return null;
}
