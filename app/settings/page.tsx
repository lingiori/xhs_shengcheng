"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Settings,
  Key,
  Link2,
  Database,
  TestTube,
  Loader2,
  Check,
  X,
} from "lucide-react";

interface LlmConfig {
  provider: string;
  baseUrl: string;
  model: string;
  apiKey: string;
}

/**
 * /settings 设置页
 * LLM 配置管理（厂商/模型/API Key/Base URL），连通测试
 * 展示数据目录信息
 *
 * 调用的 API：
 * - GET /api/settings - 获取当前配置
 * - PUT /api/settings - 保存配置
 * - POST /api/settings/test-llm - 测试 LLM 连通性
 */
export default function SettingsPage() {
  const [llm, setLlm] = useState<LlmConfig>({
    provider: "deepseek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
    apiKey: "",
  });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<
    | null
    | { ok: boolean; latencyMs: number; error?: string }
  >(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok && data.data.llm_config) {
          const cfg = JSON.parse(data.data.llm_config);
          setLlm((prev) => ({ ...prev, ...cfg }));
        }
      });
  }, []);

  const handleSave = async () => {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ llm }),
    });
    if (res.ok) {
      toast.success("配置已保存");
    } else {
      toast.error("保存失败");
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await fetch("/api/settings/test-llm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(llm),
    });
    const data = await res.json();
    setTestResult(data.data);
    setTesting(false);
    if (data.ok) {
      toast.success(`连通成功，延迟 ${data.data.latencyMs}ms`);
    } else {
      toast.error(data.data.error || "连通失败");
    }
  };

  return (
    <div className="min-h-full flex flex-col">
      <TopBar />

      <main className="flex-1 p-6 max-w-[900px] mx-auto w-full">
        <h1 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          系统设置
        </h1>

        <div className="space-y-6">
          {/* LLM Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Key className="w-4 h-4 text-primary" />
                LLM 配置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">厂商</label>
                  <Input
                    value={llm.provider}
                    onChange={(e) =>
                      setLlm({ ...llm, provider: e.target.value })
                    }
                    placeholder="deepseek"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">模型</label>
                  <Input
                    value={llm.model}
                    onChange={(e) =>
                      setLlm({ ...llm, model: e.target.value })
                    }
                    placeholder="deepseek-chat"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  Base URL
                </label>
                <Input
                  value={llm.baseUrl}
                  onChange={(e) =>
                    setLlm({ ...llm, baseUrl: e.target.value })
                  }
                  placeholder="https://api.deepseek.com/v1"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5" />
                  API Key
                </label>
                <Input
                  type="password"
                  value={llm.apiKey}
                  onChange={(e) =>
                    setLlm({ ...llm, apiKey: e.target.value })
                  }
                  placeholder="sk-..."
                />
              </div>

              <Separator />

              <div className="flex items-center gap-3">
                <Button onClick={handleSave}>保存配置</Button>
                <Button
                  variant="outline"
                  onClick={handleTest}
                  disabled={testing || !llm.apiKey}
                  className="gap-2"
                >
                  {testing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <TestTube className="w-4 h-4" />
                  )}
                  测试连通
                </Button>
                {testResult && (
                  <div className="flex items-center gap-1.5 text-sm">
                    {testResult.ok ? (
                      <>
                        <Check className="w-4 h-4 text-green-500" />
                        <span className="text-green-600">
                          延迟 {testResult.latencyMs}ms
                        </span>
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4 text-destructive" />
                        <span className="text-destructive">失败</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Data Directory */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="w-4 h-4 text-primary" />
                数据目录
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                数据存储在项目根目录的 <code className="bg-muted px-1 py-0.5 rounded">./data</code>{" "}
                文件夹中，包含 SQLite 数据库和下载的图片。
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
