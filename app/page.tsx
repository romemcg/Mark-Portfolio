import Link from "next/link";
import { Hero } from "@/components/Hero";
import { CompanyDrum } from "@/components/film/CompanyDrum";
import { Reveal } from "@/components/Reveal";
import { AudienceNav } from "@/components/AudienceNav";
import { SectionHead } from "@/components/home/SectionHead";
import { ImpactDashboard } from "@/components/home/ImpactDashboard";
import { PlatformStack } from "@/components/home/PlatformStack";
import { Showcase } from "@/components/home/Showcase";
import { ExperienceMap } from "@/components/home/ExperienceMap";
import { TalkCta } from "@/components/TalkCta";
import { ProjectGallery } from "@/components/film/ProjectGallery";
import { BrandFilm } from "@/components/film/BrandFilm";
import { Signature } from "@/components/film/Signature";
import { VoiceStages } from "@/components/home/VoiceStages";
import { PhotoFan } from "@/components/home/PhotoFan";

// One narrative: introduction, journey, expertise, evidence, what I build, trust, connection.
export default function Home() {
  return (
    <>
      <Hero />
      <CompanyDrum />

      <section className="wrap sec">
        <SectionHead eyebrow="Journey" title="Engineering first. Product ever since." lead="From electronics manufacturing in the Philippines to IoT, digital twin and smart city platforms in the Gulf." />
        <ExperienceMap />
        <Link href="/career/" className="btn btn-ghost mt-6">The full career timeline <span aria-hidden>→</span></Link>
      </section>

      <ProjectGallery head={<SectionHead eyebrow="Innovation" title="Products I design and build myself." />}>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/projects/" className="btn btn-ghost">All projects <span aria-hidden>→</span></Link><Link href="/lab/" className="btn btn-ghost">Try the interactive demos</Link></div>
        </ProjectGallery>

      <section>
        <VoiceStages head={<SectionHead eyebrow="Voices" title="What people who worked with me say." />} />
      </section>

      <BrandFilm />

      <section className="wrap sec">
        <SectionHead eyebrow="Expertise" title="From a sensor on a wall to a decision in a room." lead="The platform work I do, layer by layer. Switch between plain language and technical detail." />
        <PlatformStack />
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Evidence" title="Adoption, not launch, is the finish line." lead="What changed in each role. Pick a chapter." />
        <ImpactDashboard />
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Judgment" title="Problems, decisions and trade offs." />
        <Showcase />
        <Link href="/case-studies/" className="btn btn-ghost mt-6">All case studies <span aria-hidden>→</span></Link>
      </section>

      <div className="sec"><AudienceNav on="" /></div>
      <PhotoFan />
      <TalkCta />
      <Signature />
    </>
  );
}
