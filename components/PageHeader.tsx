import { PageOpen } from "./pages/PageOpen";

export function PageHeader(props: { eyebrow: string; title: string; intro?: string }) {
  return <PageOpen {...props} />;
}
