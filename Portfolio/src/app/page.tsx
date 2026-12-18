import About from "@/components/About";
import Achievements from "@/components/Achievements";
import Certificates from "@/components/Certificates";
import CodingProfiles from "@/components/CodingProfiles";
import Contact from "@/components/Contact";
import CursorGlow from "@/components/CursorGlow";
import Education from "@/components/Education";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import LearningJourney from "@/components/LearningJourney";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Resume from "@/components/Resume";
import Skills from "@/components/Skills";
import { OwnerProvider } from "@/components/owner/OwnerContext";
import { getContent } from "@/lib/server/content";

// Content can be edited from the site itself, so this page is rendered fresh on each request.
export const dynamic = "force-dynamic";

export default async function Page() {
  const c = await getContent();
  return (
    <OwnerProvider>
      <Navbar />
      <CursorGlow />
      <main id="main">
        <Hero settings={c.settings} />
        <About about={c.about} education={c.education} />
        <Education education={c.education} />
        <Skills skills={c.skills} />
        <Projects projects={c.projects} />
        <Certificates certificates={c.certificates} />
        <Achievements achievements={c.achievements} />
        <CodingProfiles settings={c.settings} />
        <LearningJourney learning={c.learning} />
        <Resume settings={c.settings} />
        <Contact settings={c.settings} />
      </main>
      <Footer settings={c.settings} />
    </OwnerProvider>
  );
}
