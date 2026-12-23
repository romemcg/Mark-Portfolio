import type { Metadata } from "next";
import { Drop } from "@/components/showcase/Drop";
import { projects } from "@/content/data";
import { ProjectIndex } from "@/components/pages/ProjectIndex";

export const metadata: Metadata = { title: "Projects", description: "Products Mark Gomez builds and explores, plus the work behind his roles.", alternates: { canonical: "/projects/" } };

export default function Projects() {
  return (
    <>
      <header className="wrap work-head">
        <h1><Drop className="work-big" text="Work" /><sup>({projects.filter((p) => !p.parent).length})</sup></h1>
        <p>Personal products I build to learn, and the work behind my roles.</p>
      </header>
      <ProjectIndex />
    </>
  );
}
