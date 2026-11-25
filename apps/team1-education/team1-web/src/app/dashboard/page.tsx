import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import NurturaApp from '@/components/nurtura/NurturaApp'

export default async function DashboardPage() {
  const { userId } = await auth()

  if (!userId) {
    redirect('/')
  }

  return <NurturaApp initialView="workspace" />
}
