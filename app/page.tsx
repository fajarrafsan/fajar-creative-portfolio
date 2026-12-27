import { SiteHeader } from "@/app/components/site-header";
import { BehindTheScreen } from "@/app/sections/behind-the-screen";
import { ContactSection } from "@/app/sections/contact-section";
import { CvPreview } from "@/app/sections/cv-preview";
import { PosterHero } from "@/app/sections/poster-hero";
import { ProjectsSection } from "@/app/sections/projects-section";
import { RequestPath } from "@/app/sections/request-path";
import { CertificatesSection, HistorySection, ProfileSection } from "@/app/sections/resume-section";
import { StackSection } from "@/app/sections/stack-section";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <PosterHero />
        <div id="content">
          <BehindTheScreen />
        </div>
        <ProjectsSection />
        <RequestPath />
        <StackSection />
        {/* One paper field: separate backgrounds would show a hairline between them. */}
        <div className="bg-paper">
          <ProfileSection />
          <HistorySection />
          <CertificatesSection />
        </div>
        <ContactSection />
      </main>
      <CvPreview />
    </>
  );
}
