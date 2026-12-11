import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth-context';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'FrameLoop', template: '%s | FrameLoop' },
  description:
    'FrameLoop: pre-owned eyewear marketplace (placeholder UI, design pending approval).',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
