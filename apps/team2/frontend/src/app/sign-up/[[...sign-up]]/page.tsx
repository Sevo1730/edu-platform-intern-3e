import AuthShell from '@/app/_components/AuthShell';
import SignUpCard from '@/app/_components/SignUpCard';
import { isClerkConfigured } from '@/lib/clerk';

export default function SignUpPage() {
  if (!isClerkConfigured()) {
    return (
      <AuthShell
        title="Clerk setup is still missing"
        description="Add your Clerk publishable key and secret key in the Team 2 frontend env file, then come back to finish registration."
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
      title="Create your player profile"
      description="Fill in email, password, and alban tushaal, then choose boss or employee. Boss users get their own space, and employees join a boss space with an invite code."
      alternateLabel="Already have an account?"
      alternateHref="/sign-in"
    >
      <SignUpCard />
    </AuthShell>
  );
}
