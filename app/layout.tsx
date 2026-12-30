import type { Metadata, Viewport } from "next";
import "./globals.css";
import { TechBackground } from "@/components/TechBackground";
import { Nav } from "@/components/Nav";
import { ViewTransitions } from "@/components/ViewTransitions";
import { Footer } from "@/components/Footer";
import { Spotlight } from "@/components/Spotlight";
import { CommandPalette } from "@/components/CommandPalette";
import { Providers } from "@/components/Providers";
import { Analytics } from "@/components/Analytics";
import { MobileBar } from "@/components/MobileBar";
import { AvatarIntro } from "@/components/AvatarIntro";
import { WelcomeAudio } from "@/components/WelcomeAudio";
import { themeScript } from "@/lib/theme";
import { site } from "@/content/data";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.seoName} | Technical Product Manager, AIoT and Smart City Platforms`, template: `%s | ${site.seoName}` },
  description: "Mark Jerome Gomez is a Technical Product Manager and Product Owner based in the UAE. AI, IoT and digital platforms, smart cities, digital twins, robotics integration, and products he builds.",
  openGraph: { title: site.seoName, description: site.tagline, siteName: site.seoName, type: "website", images: [{ url: `${site.url}/img/og-cover.jpg`, width: 1200, height: 630, alt: "Mark Jerome Gomez, technical product manager" }] },
  twitter: { card: "summary_large_image", title: site.seoName, description: site.tagline, images: [`${site.url}/img/og-cover.jpg`] },
  alternates: { canonical: "/" },
  // The site ships its own light and dark themes. Stops Brave Night Mode (Dark Reader) re-theming either one.
  other: { "darkreader-lock": "true" },
};
export const viewport: Viewport = { themeColor: "#070E1C", colorScheme: "dark light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ld = {
    "@context": "https://schema.org", "@type": "Person", name: site.fullName, alternateName: site.name, url: site.url,
    email: site.email, sameAs: [site.linkedin, site.github], address: { "@type": "PostalAddress", addressCountry: "AE" },
    alumniOf: [{ "@type": "CollegeOrUniversity", name: "University of Batangas" }, { "@type": "CollegeOrUniversity", name: "Philippine Christian University" }],
    jobTitle: "Technical Product Manager | Product Owner", knowsAbout: ["AI product management", "Large language models", "AI agents", "AIoT", "Digital twins", "Smart cities", "IoT", "Robotics integration", "Predictive maintenance", "Systems integration"],
  };
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: 'try{if(sessionStorage.getItem("intro"))document.documentElement.dataset.introSeen="1"}catch(e){}' }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;800&family=Fraunces:ital,opsz,wght@0,9..144,300..500;1,9..144,300..500&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <noscript><style>{`.avi{display:none!important}[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Providers>
          <ViewTransitions />
          <Nav />
          <TechBackground />
          <main id="main">{children}</main>
          <AvatarIntro />
          <WelcomeAudio />
          <Footer />
          <Spotlight />
          <CommandPalette />
          <MobileBar />
          <Analytics />
        </Providers>
        <script dangerouslySetInnerHTML={{ __html: "window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};" }} />
        <script defer src="/_vercel/insights/script.js" />
      </body>
    </html>
  );
}
