// team3-web/src/app/page.tsx
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { DisplayProvider } from './battle/_components/DisplayProvider';
import LandingHero from './_components/LandingHero';

export default async function Page() {
  const { userId } = await auth();

  if (userId) redirect('/dashboard');

  return (
    <DisplayProvider>
      <LandingHero />
    </DisplayProvider>
  );
}
