import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mvland - 音樂、MV、歌詞',
  description: 'A place for music videos.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
