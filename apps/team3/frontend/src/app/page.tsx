'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import Navbar from './_components/Navbar';
import Hero from './_components/Hero';
import AiAssistant from './_components/Aiassistant';
import HowItWorks from './_components/Howitworks';
import Benefits from './_components/Benefits';
import Integrations from './_components/Integrations';
import FinalCTA from './_components/Finalcta';
import Footer from './_components/Footer';

export default function Home() {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useUser();

  useEffect(() => {
    if (!isLoaded) return;
    if (isSignedIn) {
      router.push('/after-login');
    }
  }, [isSignedIn, isLoaded]);

  if (!isLoaded || isSignedIn) return null;

  return (
    <main className="bg-[#05080f]">
      <Navbar />
      <Hero />
      <AiAssistant />
      <HowItWorks />
      <Benefits />
      <Integrations />
      <FinalCTA />
      <Footer />
    </main>
  );
}
