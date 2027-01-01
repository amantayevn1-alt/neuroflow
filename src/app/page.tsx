import { AdditionalServices } from "@/components/AdditionalServices";
import { AutomationFlow } from "@/components/AutomationFlow";
import { ContactForm } from "@/components/ContactForm";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { MontageSection } from "@/components/MontageSection";
import { Pricing } from "@/components/Pricing";
import { Process } from "@/components/Process";
import { Solutions } from "@/components/Solutions";

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Solutions />
        <AutomationFlow />
        <Process />
        <Pricing />
        <AdditionalServices />
        <FAQ />
        <ContactForm />
        <MontageSection />
      </main>
      <Footer />
    </>
  );
}
