"use client";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    const d = document.documentElement;
    const read = () => setTheme(d.getAttribute("data-theme") || "dark");
    read();
    const mo = new MutationObserver(read);
    mo.observe(d, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  function toggle() {
    const next = theme === "light" ? "dark" : "light";
    const apply = () => {
      document.documentElement.setAttribute("data-theme", next);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#F7F8FB" : "#070E1C");
    };
    try { localStorage.setItem("theme", next); } catch {}
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) doc.startViewTransition(apply);
    else apply();
  }
  const label = `Switch to ${theme === "light" ? "dark" : "light"} mode`;
  return (
    <button onClick={toggle} aria-label={label} title={label} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line/15 text-soft transition hover:border-accent hover:text-ink">
      <svg viewBox="0 0 24 24" className="theme-icon theme-sun h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></svg>
      <svg viewBox="0 0 24 24" className="theme-icon theme-moon h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" /></svg>
    </button>
  );
}
