// A headline whose letters drop into place one by one.
export function Drop({ text, as: Tag = "span", className = "" }: { text: string; as?: "span" | "h1" | "h2"; className?: string }) {
  let n = 0;
  return (
    <Tag className={`drop ${className}`} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden><span className="drop-w">{[...w].map((c, j) => <i key={j} style={{ ["--n" as string]: n++ }}>{c}</i>)}</span>{" "}</span>
      ))}
    </Tag>
  );
}
