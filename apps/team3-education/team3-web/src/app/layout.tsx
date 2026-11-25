// team3-web/src/app/layout.tsx
import { ClerkProvider } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import Navbar from './_components/NavBar';
import './global.css';
import { ApolloClientProvider } from '@/_providers/apollo-provider';

export const metadata = {
  title: 'BunnyBrawl',
  description: 'Compete. Learn. Win.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId, getToken } = await auth();
  const token = await getToken();

  return (
    <ClerkProvider>
      <html lang="en">
        <body className="bg-[#1a1a27] min-h-screen text-white">
          <ApolloClientProvider token={token}>
            {' '}
            {/* ← pass token */}
            <div className="relative z-10 flex flex-col min-h-screen">
              {userId && <Navbar />}
              <main className="flex-1">{children}</main>
            </div>
          </ApolloClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
