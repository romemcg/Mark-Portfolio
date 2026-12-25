import Link from "next/link";
import { CareerStory } from "@/components/film/CareerStory";
import { CityFlight } from "@/components/film/CityFlight";
import { Statement } from "@/components/film/Statement";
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
import { RotatingClaim, ParticleLines } from "@/components/showcase/Kinetic";
import { Signature } from "@/components/film/Signature";
import { VoiceStages } from "@/components/home/VoiceStages";
import { Buddy } from "@/components/home/Buddy";
import { Lens, PhoneIntro, PhoneVoices } from "@/components/home/PhoneStory";
import { PhotoFan } from "@/components/home/PhotoFan";

const closing: [string, string] = ["Shipping is the start.", "The work counts when people use it."];

// One narrative: introduction, journey, expertise, evidence, what I build, trust, connection.
export default function Home() {
  return (
    <>
      <Hero />
      <CompanyDrum />
      <RotatingClaim />
      <Buddy act="stairs" />

      <section className="wrap sec">
        <SectionHead eyebrow="Journey" title="Engineering first. Product ever since." lead="From electronics manufacturing in the Philippines to IoT, digital twin and smart city platforms in the Gulf." />
        <CareerStory />
        <ExperienceMap />
        <Link href="/career/" className="btn btn-ghost mt-6">The full career timeline <span aria-hidden>→</span></Link>
      </section>

      <Buddy act="jump" />

      <ProjectGallery head={<><SectionHead eyebrow="Selected work" title={<>Personal <i>&amp;</i> Professional Projects.</>} /></>}>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/projects/" className="btn btn-ghost">All projects <span aria-hidden>→</span></Link><Link href="/lab/" className="btn btn-ghost">Try the interactive demos</Link></div>
        </ProjectGallery>

      <section>
        <PhoneVoices />
        <div className="wide-only"><VoiceStages head={<SectionHead eyebrow="Voices" title="What people who worked with me say." />} /></div>
      </section>

      <span id="after-voices" />
      <CityFlight />

      <Statement text="I follow the signal from the device all the way to the decision." accent={4} />
      <Buddy act="run" />

      <section className="wrap sec">
        <SectionHead eyebrow="Expertise" title="From a sensor on a wall to a decision in a room." lead="The platform work I do, layer by layer. Switch between plain language and technical detail." />
        <PlatformStack />
      </section>

      <ParticleLines lines={closing} />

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
      <div className="signoff"><Buddy act="seat" /><Signature /></div>
    </>
  );
}
