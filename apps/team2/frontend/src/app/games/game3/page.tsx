'use client';
import { useRouter } from 'next/navigation';
import CarDashGame from './_components/CarDashGame';

export default function CarDashPage() {
  const router = useRouter();
  return <CarDashGame onExit={() => router.push('/games')} />;
}
