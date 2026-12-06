export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="relative pb-8 pt-16 md:pt-24" data-twin-ambient="">
      <div aria-hidden className="gridlines" />
      <div className="wrap relative"><div className="panel panel-head rise"><span aria-hidden className="scanline" />
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-4 max-w-3xl text-[clamp(2.5rem,7vw,4.8rem)]">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-soft">{intro}</p>}
      </div></div>
    </section>
  );
}
