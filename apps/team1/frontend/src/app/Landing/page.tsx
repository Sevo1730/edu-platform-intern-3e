import { CTABanner } from './_components/CTABanner';
import { Features } from './_components/Features';
import { Footer } from './_components/Footer';
import { Hero } from './_components/Hero';
import { HowItWorks } from './_components/HowItWorks';
import { Navbar } from './_components/Navbar';
import { Trust } from './_components/Trust';
import { UseCases } from './_components/UseCases';

export default function Landing() {
  return (
    <main className="bg-background text-foreground">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <UseCases />
      <Trust />
      <CTABanner />
      <Footer />
    </main>
  );
}
