"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { TopBar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  ArrowLeft,
  Save,
  Copy,
  Download,
  Trash2,
  Smartphone,
  Type,
  FileText,
  Tag,
  ImageIcon,
} from "lucide-react";

interface NoteDetail {
  id: string;
  sourceType: string;
  title: string;
  body: string;
  tags: string;
  images: string;
  status: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * /note/[id] 笔记详情/编辑页
 * 动态路由，支持查看、编辑、保存、复制、导出、删除笔记
 * 左栏：编辑器（标题/正文/标签）+ 操作按钮
 * 右栏：手机预览
 *
 * 路由参数：
 * - id: string - 笔记ID
 *
 * 调用的 API：
 * - GET /api/notes/[id] - 获取笔记详情
 * - PATCH /api/notes/[id] - 保存编辑
 * - GET /api/notes/[id]/export - 导出笔记 ZIP
 * - DELETE /api/notes/[id] - 删除笔记
 */
export default function NoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [note, setNote] = useState<NoteDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/notes/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setNote(data.data);
        else toast.error("笔记不存在");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!note) return;
    setSaving(true);
    const res = await fetch(`/api/notes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: note.title,
        body: note.body,
        tags: JSON.parse(note.tags || "[]"),
      }),
    });
    if (res.ok) {
      toast.success("已保存");
    } else {
      toast.error("保存失败");
    }
    setSaving(false);
  };

  const handleCopy = () => {
    if (!note) return;
    const tags = JSON.parse(note.tags || "[]") as string[];
    const text = `${note.title}\n\n${note.body}\n\n${tags.map((t) => `#${t}`).join(" ")}`;
    navigator.clipboard.writeText(text);
    toast.success("已复制到剪贴板");
  };

  const handleExport = async () => {
    const res = await fetch(`/api/notes/${id}/export`);
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `note-${id}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("导出成功");
    }
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("已删除");
      router.push("/history");
    }
  };

  const tags = note ? (JSON.parse(note.tags || "[]") as string[]) : [];

  return (
    <div className="min-h-full flex flex-col">
      <TopBar />

      <main className="flex-1 flex gap-6 p-6 max-w-[1440px] mx-auto w-full">
        {/* Left - Editor */}
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          <div className="flex items-center gap-3">
            <Link href="/history">
              <Button variant="outline" size="sm" className="gap-1">
                <ArrowLeft className="w-4 h-4" />
                返回
              </Button>
            </Link>
            {loading ? (
              <Skeleton className="h-5 w-40" />
            ) : (
              <span className="text-sm text-muted-foreground">
                创建于 {note ? new Date(note.createdAt).toLocaleString("zh-CN") : ""}
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : note ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  编辑笔记
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5" />
                    标题
                  </label>
                  <Input
                    value={note.title}
                    onChange={(e) => setNote({ ...note, title: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    正文
                  </label>
                  <Textarea
                    value={note.body}
                    onChange={(e) => setNote({ ...note, body: e.target.value })}
                    rows={12}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    标签
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, i) => (
                      <Badge key={i} variant="secondary">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={saving} className="gap-2">
                    {saving ? (
                      <>加载中...</>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        保存
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleCopy} className="gap-2">
                    <Copy className="w-4 h-4" />
                    复制
                  </Button>
                  <Button variant="outline" onClick={handleExport} className="gap-2">
                    <Download className="w-4 h-4" />
                    打包下载
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-2 text-destructive hover:text-destructive"
                    onClick={handleDelete}
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>

        {/* Right - Preview */}
        <div className="w-[380px] shrink-0">
          <Card className="sticky top-20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-primary" />
                预览
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mx-auto w-[320px] rounded-[32px] border-4 border-foreground/10 bg-white overflow-hidden shadow-lg">
                <div className="h-6 bg-white flex items-center justify-center">
                  <div className="w-20 h-4 bg-foreground/10 rounded-full" />
                </div>
                <div className="p-4 space-y-4 min-h-[480px]">
                  {note ? (
                    <>
                      <h3 className="text-lg font-bold leading-snug">{note.title}</h3>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{note.body}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {tags.map((tag, i) => (
                          <span
                            key={i}
                            className="text-xs text-[#FF2442] bg-[#FF2442]/10 px-2 py-0.5 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3 py-8">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-32 w-full rounded-lg" />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`aspect-square rounded-lg bg-muted flex items-center justify-center ${
                          i === 1 ? "col-span-2" : ""
                        }`}
                      >
                        <ImageIcon className="w-8 h-8 text-muted-foreground/40" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
