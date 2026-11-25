import { ClerkProvider } from '@clerk/nextjs';
import './global.css';
import ClientLayout from './_components/ClientLayout';
import { isClerkConfigured } from '@/lib/clerk';

export const metadata = {
  title: 'GameHub — Team 2',
  description: 'Employee gaming platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const content = <ClientLayout>{children}</ClientLayout>;

  return (
    <html lang="en">
      <body>
        {isClerkConfigured() ? (
          <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up">
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}
