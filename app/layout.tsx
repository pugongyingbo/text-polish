import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "公众号排版编辑器 - Markdown 编辑器",
  description: "功能强大的 Markdown 编辑器，支持智能排版、公众号样式导出",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased m-0 p-0">
        {children}
      </body>
    </html>
  );
}
