"use client";
import { useEffect } from "react";
declare global { interface Window { va?: (...args: unknown[]) => void } }

// Cookieless events through Vercel Web Analytics. Only the file or page name is sent, never personal data.
export function Analytics() {
  useEffect(() => {
    const track = (name: string, data: Record<string, string>) => window.va?.("event", { name, data });
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]");
      if (!a) return;
      const h = a.getAttribute("href") ?? ""; const from = location.pathname;
      if (h.endsWith(".pdf")) track("document_download", { file: h.split("/").pop()!, from });
      else if (h.startsWith("mailto:")) track("contact", { method: "email", from });
      else if (h.startsWith("tel:")) track("contact", { method: "phone", from });
      else if (h.endsWith(".vcf")) track("contact", { method: "save_contact", from });
      else if (h.includes("linkedin.com")) track("contact", { method: "linkedin", from });
      else if (/^\/(projects|case-studies)\/[^/#]+/.test(h) || h === "/case-study/") track("work_open", { page: h, from });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
