import { TalkCta } from "./TalkCta";
export function HireCta({ title = "Worth a conversation?" }: { title?: string }) {
  return <TalkCta title={title} lead="The fastest way to reach me is email." />;
}
