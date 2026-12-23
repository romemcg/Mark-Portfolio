import type { Metadata } from "next";
import { PageOpen } from "@/components/pages/PageOpen";
import { ProjectIndex } from "@/components/pages/ProjectIndex";

export const metadata: Metadata = { title: "Projects", description: "Products Mark Gomez builds and explores, plus the work behind his roles.", alternates: { canonical: "/projects/" } };

export default function Projects() {
  return (
    <>
      <PageOpen eyebrow="Projects" title={<>Things I&rsquo;ve built.</>} intro="Personal products I build to learn, and the work behind my roles." />
      <ProjectIndex />
    </>
  );
}
