import type { Metadata } from 'next';
import { preconnect } from 'react-dom';
import './globals.css';

export const metadata: Metadata = {
  title: '短剧剧本生成器 - AI智能创作',
  description:
    'AI驱动的短剧剧本生成工具，输入主题和类型，一键生成专业短剧剧本，支持流式输出和TXT导出。',
  keywords: ['短剧', '剧本', 'AI创作', '编剧', '短视频'],
};

function FontPreload() {
  preconnect('https://fonts.googleapis.cn');
  preconnect('https://fonts.gstatic.cn');
  return null;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <FontPreload />
      <body className="antialiased">{children}</body>
    </html>
  );
}
