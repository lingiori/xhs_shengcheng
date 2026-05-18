import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "小红书笔记智能生成助手",
  description: "输入主题/链接，生成经典图文小红书笔记",
};

/**
 * 根布局 (Root Layout)
 * 全局页面框架，所有路由共享
 * - Geist 字体（CSS 变量 --font-geist-sans）
 * - ThemeProvider (next-themes，class 模式，默认 light 主题)
 * - TooltipProvider (Radix UI)
 * - Toaster (sonner，顶部居中通知)
 * - HTML lang="zh-CN"
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <TooltipProvider>
            {children}
            <Toaster position="top-center" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
