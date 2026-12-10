import { Hero } from "@/components/sections/Hero";
import { LiveTaskDeck } from "@/components/sections/LiveTaskDeck";
import { TeamChatPreview } from "@/components/sections/TeamChatPreview";
import { ServiceBento } from "@/components/sections/ServiceBento";
import { IntegrationOrbits } from "@/components/sections/IntegrationOrbits";
import { HowItWorksStack } from "@/components/sections/HowItWorksStack";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { SectorTabs } from "@/components/sections/SectorTabs";
import { SecurityAndCollab } from "@/components/sections/SecurityAndCollab";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { PricingPlans, Guarantees } from "@/components/sections/OffersSections";
import { CtaCard } from "@/components/sections/CtaCard";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Guarantees />
      <LiveTaskDeck />
      <TeamChatPreview />
      <ServiceBento />
      <IntegrationOrbits />
      <HowItWorksStack />
      <FeaturedProjects />
      <SectorTabs />
      <PricingPlans />
      <SecurityAndCollab />
      <TestimonialsSection />
      <FaqAccordion />
      <CtaCard />
    </>
  );
}
