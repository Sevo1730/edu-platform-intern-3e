import './global.css';
import { LangProvider } from './context/LangProvider';
import { ClerkProvider } from '@clerk/nextjs';
import SyncUser from './_comp/Syncuser';
import { Syne, DM_Sans } from 'next/font/google';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '500', '600', '700', '800'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['300', '400', '500'],
});

export const metadata = {
  title: 'Meeting Room AI',
  description: 'Ухаалаг хурлын өрөөний систем',
};
import { PermissionProvider } from './context/PermissionProvider';
import { AudioCaptureProvider } from './context/AudioCaptureProvider';
import { MeetingProvider } from './context/MeetingProvider';
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mn" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="font-sans antialiased">
        <LangProvider>
          <ClerkProvider
            signInFallbackRedirectUrl="/after-login"
            signUpFallbackRedirectUrl="/after-login"
            afterSignOutUrl="/"
          >
            <PermissionProvider>
              <AudioCaptureProvider>
                <MeetingProvider>
                  <header></header>

                  <SyncUser />
                  {children}
                </MeetingProvider>
              </AudioCaptureProvider>
            </PermissionProvider>
          </ClerkProvider>
        </LangProvider>
      </body>
    </html>
  );
}
