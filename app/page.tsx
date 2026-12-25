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
import { Lens, PhoneIntro, PhoneVoices, PhoneProjects, PhoneLayers, PhoneProof, PhoneOutside } from "@/components/home/PhoneStory";
import { PhotoFan } from "@/components/home/PhotoFan";

const closing: [string, string] = ["Shipping is the start.", "The work counts when people use it."];

// One narrative: introduction, journey, expertise, evidence, what I build, trust, connection.
export default function Home() {
  return (
    <>
      {/* Wide screens read in source order. Phones reorder into one story: who, what, journey, proof, life outside work, contact. */}
      <div className="flow">
      <Hero />
      <div className="wide-only"><CompanyDrum /><RotatingClaim /></div>
      <div className="o2"><Buddy act="stairs" /></div>

      <section id="journey" className="wrap sec o5">
        <SectionHead eyebrow="Journey" title="Engineering first. Product ever since." lead="From electronics manufacturing in the Philippines to IoT, digital twin and smart city platforms in the Gulf." />
        <CareerStory />
        <div className="wide-only"><ExperienceMap /></div>
        <Link href="/career/" className="btn btn-ghost mt-6">The full career timeline <span aria-hidden>→</span></Link>
      </section>

      <div className="o6"><Buddy act="jump" /></div>

      <div className="o6"><PhoneProof /></div>
      <div className="o7"><PhoneProjects /></div>
      <div className="wide-only">
      <ProjectGallery head={<><SectionHead eyebrow="Selected work" title={<>Personal <i>&amp;</i> Professional Projects.</>} /></>}>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/projects/" className="btn btn-ghost">All projects <span aria-hidden>→</span></Link><Link href="/lab/" className="btn btn-ghost">Try the interactive demos</Link></div>
        </ProjectGallery>
      </div>

      <section className="o8">
        <PhoneVoices />
        <div className="wide-only"><VoiceStages head={<SectionHead eyebrow="Voices" title="What people who worked with me say." />} /></div>
        <span id="after-voices" />
      </section>

      <div className="wide-only"><CityFlight /><Statement text="I follow the signal from the device all the way to the decision." accent={4} /></div>
      <div className="o9"><Buddy act="run" /></div>

      <section id="expertise" className="wrap sec o2">
        <SectionHead eyebrow="What I do" title="From a sensor on a wall to a decision in a room." lead={<>The platform work I do, layer by layer.<span className="wide-only"> Switch between plain language and technical detail.</span></>} />
        <div className="wide-only"><PlatformStack /></div>
        <PhoneLayers />
      </section>

      <div className="o3"><ParticleLines lines={closing} /></div>

      <div className="wide-only">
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
      </div>

      <div className="o9"><PhoneOutside /><PhotoFan /></div>
      <div id="talk" className="o10"><TalkCta /></div>
      <div className="signoff o11"><Buddy act="seat" /><Signature /></div>
      </div>
    </>
  );
}
