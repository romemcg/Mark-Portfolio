// The opening every inner page shares: a large line of type that rises out of a mask, then the context.
export function PageOpen({ eyebrow, title, intro, children }: { eyebrow: string; title: React.ReactNode; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="po" data-twin-ambient="">
      <div className="wrap po-in">
        <p className="eyebrow po-eye">{eyebrow}</p>
        <h1 className="po-title"><span>{title}</span></h1>
        {intro && <p className="po-intro">{intro}</p>}
      </div>
      {children}
    </header>
  );
}
