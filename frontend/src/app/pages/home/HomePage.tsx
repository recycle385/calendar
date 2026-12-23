import { Footer } from "../../../shared/ui/Footer";
import { AuthHeader } from "../components/AuthHeader";
import { CtaSection } from "./components/CtaSection";
import { FaqSection } from "./components/FaqSection";
import { FeatureGrid } from "./components/FeatureGrid";
import { HeroSection } from "./components/HeroSection";
import { MyCalendarsSection } from "./components/MyCalendarsSection";
import { StepsSection } from "./components/StepsSection";
import { UseCasesSection } from "./components/UseCasesSection";
import { ValueSection } from "./components/ValueSection";

export function HomePage() {
  return (
    <>
      <AuthHeader />
      <main>
        <HeroSection />
        <MyCalendarsSection />
        <FeatureGrid />
        <StepsSection />
        <UseCasesSection />
        <ValueSection />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
