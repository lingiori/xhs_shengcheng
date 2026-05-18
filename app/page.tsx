"use client";

import { useState, useRef, useCallback } from "react";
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
  Send,
  Loader2,
  Copy,
  Download,
  RefreshCw,
  ImageIcon,
  Tag,
  Type,
  FileText,
  Smartphone,
  Wand2,
} from "lucide-react";

type Phase = "idle" | "detect" | "extract" | "generate" | "final" | "error";

interface GeneratedNote {
  title: string;
  body: string;
  tags: string[];
}

/**
 * / 首页
 * 输入主题文字或平台链接，SSE 流式生成小红书笔记
 * 左栏：输入框 + 编辑器（标题/正文/标签）+ 操作按钮（复制/导出/重新生成）
 * 右栏：手机预览（模拟小红书风格排版）
 *
 * 调用的 API：
 * - POST /api/generate - SSE 主生成流程
 * - GET /api/notes/[id]/export - 导出笔记 ZIP
 */
export default function HomePage() {
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [progressText, setProgressText] = useState("");
  const [generated, setGenerated] = useState<GeneratedNote | null>(null);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!input.trim()) return;

    setPhase("detect");
    setProgressText("正在识别输入类型...");
    setGenerated(null);
    setStreamingText("");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error("请求失败");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const match = line.match(/^data: (.+)$/m);
          if (!match) continue;

          try {
            const data = JSON.parse(match[1]);

            if (data.phase === "detect") {
              setPhase("detect");
              setProgressText(`识别到来源: ${data.sourceType}`);
            } else if (data.phase === "extract") {
              setPhase("extract");
              if (data.status === "start") setProgressText("正在抽取内容...");
              if (data.status === "progress")
                setProgressText(`下载图片 ${data.downloaded}/${data.total}...`);
              if (data.status === "done") setProgressText("抽取完成");
            } else if (data.phase === "generate") {
              setPhase("generate");
              setStreamingText((prev) => prev + data.chunk);
            } else if (data.phase === "final") {
              setPhase("final");
              setGenerated(data.note);
              setNoteId(data.noteId);
              toast.success("笔记生成完成！");
            } else if (data.phase === "error") {
              setPhase("error");
              toast.error(data.message);
            }
          } catch {
            // ignore parse errors
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        setPhase("error");
        toast.error(err.message || "生成失败");
      }
    } finally {
      abortRef.current = null;
    }
  }, [input]);

  const handleCopy = useCallback(() => {
    if (!generated) return;
    const text = `${generated.title}\n\n${generated.body}\n\n${generated.tags.map((t) => `#${t}`).join(" ")}`;
    navigator.clipboard.writeText(text);
    toast.success("已复制到剪贴板");
  }, [generated]);

  const handleExport = useCallback(async () => {
    if (!noteId) return;
    const res = await fetch(`/api/notes/${noteId}/export`);
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `note-${noteId}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("导出成功");
    }
  }, [noteId]);

  const isGenerating = phase === "detect" || phase === "extract" || phase === "generate";

  return (
    <div className="min-h-full flex flex-col">
      <TopBar />

      <main className="flex-1 flex gap-6 p-6 max-w-[1440px] mx-auto w-full">
        {/* Left Column */}
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          {/* Input Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-primary" />
                输入主题或链接
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="输入主题文字，或粘贴小红书 / 1688 链接"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                  disabled={isGenerating}
                  className="flex-1"
                />
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !input.trim()}
                  className="gap-2"
                >
                  {isGenerating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  生成
                </Button>
              </div>

              {isGenerating && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {progressText}
                  </div>
                  {phase === "generate" && (
                    <div className="p-3 bg-muted rounded-md text-sm font-mono max-h-40 overflow-y-auto whitespace-pre-wrap">
                      {streamingText || "正在生成..."}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Editor Card */}
          {(generated || phase === "final") && (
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
                    value={generated?.title ?? ""}
                    onChange={(e) =>
                      setGenerated((prev) =>
                        prev ? { ...prev, title: e.target.value } : null
                      )
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    正文
                  </label>
                  <Textarea
                    value={generated?.body ?? ""}
                    onChange={(e) =>
                      setGenerated((prev) =>
                        prev ? { ...prev, body: e.target.value } : null
                      )
                    }
                    rows={8}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    标签
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {generated?.tags.map((tag, i) => (
                      <Badge key={i} variant="secondary" className="gap-1">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="flex gap-2">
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
                    onClick={handleGenerate}
                    className="gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    重新生成
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Preview */}
        <div className="w-[380px] shrink-0">
          <Card className="sticky top-20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-primary" />
                预览
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Phone mockup */}
              <div className="mx-auto w-[320px] rounded-[32px] border-4 border-foreground/10 bg-white overflow-hidden shadow-lg">
                {/* Phone notch area */}
                <div className="h-6 bg-white flex items-center justify-center">
                  <div className="w-20 h-4 bg-foreground/10 rounded-full" />
                </div>

                {/* Content */}
                <div className="p-4 space-y-4 min-h-[480px]">
                  {generated ? (
                    <>
                      <h3 className="text-lg font-bold leading-snug">
                        {generated.title}
                      </h3>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {generated.body}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {generated.tags.map((tag, i) => (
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
                      <Skeleton className="h-4 w-5/6" />
                      <Skeleton className="h-4 w-4/5" />
                      <Skeleton className="h-32 w-full rounded-lg" />
                      <div className="flex gap-2">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>
                    </div>
                  )}

                  {/* Image placeholder */}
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
