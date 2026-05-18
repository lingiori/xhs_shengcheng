"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, History, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function TopBar() {
  const pathname = usePathname();

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-md bg-[#FF2442] flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-base">小红书笔记生成助手</span>
      </Link>

      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="gap-1.5 text-xs font-normal">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          运行中
        </Badge>

        <Link
          href="/history"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
            pathname === "/history"
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted"
          }`}
        >
          <History className="w-4 h-4" />
          历史
        </Link>

        <Link
          href="/settings"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
            pathname === "/settings"
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted"
          }`}
        >
          <Settings className="w-4 h-4" />
          设置
        </Link>
      </div>
    </header>
  );
}
