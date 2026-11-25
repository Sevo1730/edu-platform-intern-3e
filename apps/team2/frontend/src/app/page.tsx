import { auth } from '@clerk/nextjs/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import AuthShell from '@/app/_components/AuthShell';
import { getCurrentDbUser } from '@/lib/auth';
import { isClerkConfigured } from '@/lib/clerk';

export default async function Index() {
  if (!isClerkConfigured()) {
    redirect('/homepage');
  }

  const { userId } = await auth();

  if (!userId) {
    return (
      <AuthShell
        title="Welcome to Team 2 GameHub"
        description="Choose whether you want to create a new account or log into an existing one. Boss users get a private space with a unique invite code, and employees join with that code."
        alternateLabel="Already know where to go?"
        alternateHref="/sign-in"
      >
        <div className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
              Start here
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-white">
              Sign up or login
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              New users should create an account first. Returning users can log in with email and password.
            </p>
          </div>

          <div className="grid gap-3">
            <Link
              href="/sign-up"
              className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:from-purple-500 hover:to-blue-500"
            >
              Sign Up
            </Link>
            <Link
              href="/sign-in"
              className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-center text-sm font-semibold text-white transition hover:border-purple-300/40 hover:bg-white/5"
            >
              Login
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  const user = await getCurrentDbUser();
  if (!user) {
    redirect('/sign-in');
  }

  redirect('/homepage');
}
