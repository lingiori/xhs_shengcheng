"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/top-bar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Calendar,
  Trash2,
  ExternalLink,
  Filter,
  LayoutGrid,
  List,
} from "lucide-react";

interface NoteItem {
  id: string;
  sourceType: string;
  title: string;
  status: "draft" | "finalized";
  createdAt: number;
}

/**
 * /history 历史记录页
 * 展示历史笔记列表，支持网格/列表视图切换，删除笔记
 * 点击笔记卡片跳转至 /note/[id] 详情页
 *
 * 调用的 API：
 * - GET /api/notes - 获取笔记列表
 * - DELETE /api/notes/[id] - 删除单条笔记
 */
export default function HistoryPage() {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    fetch("/api/notes")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setNotes(data.data.items);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      toast.success("已删除");
    }
  };

  const sourceLabel = (type: string) => {
    const map: Record<string, string> = {
      topic: "主题",
      xiaohongshu: "小红书",
      ali1688: "1688",
    };
    return map[type] || type;
  };

  const sourceColor = (type: string) => {
    if (type === "xiaohongshu") return "bg-[#FF2442]/10 text-[#FF2442]";
    if (type === "ali1688") return "bg-[#F97316]/10 text-[#F97316]";
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="min-h-full flex flex-col">
      <TopBar />

      <main className="flex-1 p-6 max-w-[1440px] mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold">历史笔记</h1>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {loading ? (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                : "flex flex-col gap-3"
            }
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Filter className="w-12 h-12 mb-4 opacity-40" />
            <p>暂无历史笔记</p>
            <Link href="/" className="text-primary mt-2 hover:underline">
              去写第一篇
            </Link>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                : "flex flex-col gap-3"
            }
          >
            {notes.map((note) => (
              <Card key={note.id} className="group hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge
                          variant="secondary"
                          className={`text-xs ${sourceColor(note.sourceType)}`}
                        >
                          {sourceLabel(note.sourceType)}
                        </Badge>
                        {note.status === "finalized" && (
                          <Badge variant="outline" className="text-xs">
                            已发布
                          </Badge>
                        )}
                      </div>
                      <Link
                        href={`/note/${note.id}`}
                        className="font-medium line-clamp-2 hover:text-primary transition-colors"
                      >
                        {note.title || "无标题"}
                      </Link>
                      <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {new Date(note.createdAt).toLocaleDateString("zh-CN")}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/note/${note.id}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(note.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
