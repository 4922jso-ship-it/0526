import './globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Navbar from './components/Navbar';

export const metadata: Metadata = {
  title: '농업 과제 공유 플랫폼',
  description: '학생이 만든 농업 서비스를 카드로 공유하는 플랫폼',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
