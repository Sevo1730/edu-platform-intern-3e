import AuthShell from '@/app/_components/AuthShell';
import SignInCard from '@/app/_components/SignInCard';
import { isClerkConfigured } from '@/lib/clerk';

export default function SignInPage() {
  if (!isClerkConfigured()) {
    return (
      <AuthShell
        title="Clerk setup is still missing"
        description="Add your Clerk publishable key and secret key in the Team 2 frontend env file, then reload this page."
        alternateLabel="After adding the keys,"
        alternateHref="/homepage"
      >
        <div className="space-y-4 rounded-3xl border border-amber-400/20 bg-amber-500/10 p-6 text-slate-200">
          <p className="text-lg font-semibold text-white">Required env values</p>
          <div className="space-y-2 text-sm text-slate-300">
            <p>`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`</p>
            <p>`CLERK_SECRET_KEY`</p>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Login and jump back in"
      description="Use your email and password to enter the same GameHub experience and continue from your existing account."
      alternateLabel="Need an account?"
      alternateHref="/sign-up"
    >
      <SignInCard />
    </AuthShell>
  );
}
