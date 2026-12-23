import Link from "next/link";

export function Wordmark({ onClick, large }: { onClick?: () => void; large?: boolean }) {
  return (
    <Link href="/" onClick={onClick} aria-label="Mark Gomez, home" className="wordmark inline-flex items-baseline whitespace-nowrap" style={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 800, letterSpacing: "-0.005em", fontSize: large ? "1.9rem" : "1.6rem", lineHeight: 1.15 }}>
      <span className="wordmark-wrap" aria-hidden="true">
        <span className="wordmark-text">Mark Gomez<span className="text-accent">.</span></span>
        <span className="wordmark-pen" />
      </span>
    </Link>
  );
}
