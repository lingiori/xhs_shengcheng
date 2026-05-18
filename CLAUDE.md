# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> 给未来 Claude Code 会话的项目上下文。保持精简，详细规格看引用文档。

## 项目身份

**小红书笔记智能生成助手** — B/S 架构本地工具，单用户单机运行。

输入主题文本 / 小红书链接 / 1688 商品链接，输出经典图文小红书笔记（标题 + 正文 + 标签 + 图集）。

**当前状态**：MVP 完成。全部 7 个里程碑（M0-M7）已交付，93 个自动化测试全绿，16 个 API 接口 + 4 个前端页面全部就绪。

## 关键约束（不可违背）

1. **本地优先，不是 SaaS** — 永远不要提多租户、不要部署到 Vercel、不要做账号系统。所有数据落本地 SQLite + 本地图片目录。
2. **LLM 走 OpenAI 兼容协议** — 用 `openai` SDK 配 `baseURL` + `model`，支持 DeepSeek / Qwen / Kimi / GLM 一键切换。**不要硬编码 Anthropic / OpenAI 官方端点**。
3. **抽取层只用 OpenCLI** — 通过 `execa` 调 `opencli xiaohongshu …` / `opencli 1688 …`。**不要自写 puppeteer 爬虫**。OpenCLI 依赖用户本地 Chrome + Browser Bridge 扩展 + 已登录目标平台。
4. **生成走 SSE 流式** — 后端用 Server-Sent Events 推 `phase: 'detect' | 'extract' | 'generate' | 'final' | 'error'`。**不要用 WebSocket，不要等待整段返回**。
5. **隐私日志** — 默认日志不写用户输入文本，只写 traceId + phase + 耗时。
6. **抖音 / 淘宝是 V2** — 当前 OpenCLI 没有消费侧抖音 / 淘宝适配器。MVP 范围是 主题 + 小红书 + 1688，三选一。

## 技术栈速查

- **前端**：Next.js 16.2.6 + React 19.2.4 + TypeScript 5 + Tailwind CSS v4 + shadcn/ui (neutral 主题) + lucide-react + sonner (toast)
- **后端**：Next.js Route Handlers + `node:sqlite` (Node 24 DatabaseSync) + execa + openai SDK + sharp + archiver + pino
- **测试**：vitest + happy-dom + @testing-library/react + msw (HTTP mock)
- **运行环境**：Node >= 24，`next start` 本地启动（**不上 Vercel**，长任务超时会被掐）

> **注意**：技术方案.md 中写的是 better-sqlite3 和 Next.js 15，实际因 Windows 编译环境限制改用 `node:sqlite` (Node 24 内置)，框架版本也升级到 Next.js 16.2.6。以代码为准。

## 命令参考

```bash
# 开发
pnpm dev              # Turbopack 开发服务器 localhost:3000
pnpm build            # 生产构建
pnpm start            # 生产服务器

# 数据库
pnpm db:init          # 初始化 SQLite + migrations（首次运行前必做）

# 测试
pnpm test             # 全量测试（unit + integration）
pnpm test:watch       # 监听模式
pnpm test:coverage    # 覆盖率报告（阈值 70%）

# 代码质量
pnpm lint             # ESLint --fix
```

## 高层架构

### 进程拓扑

```
用户机器
├── Chrome（已登录小红书/1688 + Browser Bridge 扩展）
│   └── 与 OpenCLI Daemon 通过 CDP 通信（端口 19825）
│
└── Node 进程（next start :3000）
    ├── Web UI（Next.js App Router，localhost:3000）
    ├── API Routes（/api/generate /api/notes /api/healthz …）
    │   ├── 输入识别 → 路由到 Parser
    │   ├── Parser（execa 调 opencli）→ 产出 MaterialPack
    │   └── Generator（openai SDK 流式）→ 产出 GeneratedNote
    ├── SQLite（data/app.db）+ 图片目录（data/images/）
    └── pino 日志（data/logs/）
```

### 数据流（核心）

```
输入 ──► detectSourceType ──► Parser.extract ──► MaterialPack ──► LLM.generate ──► GeneratedNote ──► SQLite + 图片目录
                                    │                                              │
                                    ▼                                              ▼
                              opencli xxxx（Chrome）                          SSE 流式到前端
```

### 核心数据结构

```ts
type SourceType = 'topic' | 'xiaohongshu' | 'ali1688' | 'douyin' | 'taobao';

interface MaterialPack {            // 抽取层产出
  sourceType: SourceType;
  rawInput: string;
  title?: string; body?: string; tags?: string[];
  imageLocalPaths: string[];
  productInfo?: { name: string; price?: string; sellingPoints?: string[]; skus?: string[] };
  meta?: Record<string, unknown>;
}

interface GeneratedNote {           // 生成层产出
  title: string; body: string; tags: string[];
  coverSuggestion?: { imageIndex: number; reason: string };
}
```

### 模块解耦原则

- `lib/parsers/<source>.ts` —— 只产 `MaterialPack`，不接触 LLM
- `lib/llm/generate.ts` —— 只吃 `MaterialPack`，不接触 OpenCLI
- `app/api/generate/route.ts` —— 编排器，把两者串起来，推 SSE 事件

修改代码后自检：parser 目录里没有 `import 'openai'`，llm 目录里没有 `import execa`。

## SSE 协议（前后端契约）

后端推送的事件必须严格按 `lib/types.ts` 中的 `sseEventSchema`（zod discriminatedUnion）：

```ts
type SseEvent =
  | { phase: 'detect';   sourceType: SourceType }
  | { phase: 'extract';  status: 'start' | 'progress' | 'done'; pack?: MaterialPack; downloaded?: number; total?: number }
  | { phase: 'generate'; chunk: string }
  | { phase: 'final';    note: GeneratedNote; noteId: string }
  | { phase: 'error';    code: string; message: string; recoverable: boolean };
```

每条形如：
```
event: progress
data: {"phase":"extract","status":"done","pack":{...}}

```

实现细节在 `lib/utils/sse.ts`（ReadableStream + TextEncoder），前端消费在 `app/page.tsx`（fetch + getReader + TextDecoder）。

## 数据库约定

- **驱动**：`node:sqlite` 的 `DatabaseSync`，单例模式（`lib/storage/db.ts`）
- **WAL 模式**：`getDb()` 中自动执行 `PRAGMA journal_mode = WAL`
- **StatementSync 没有 finalize()**：`node:sqlite` 的 prepared statement 不支持 `.finalize()`，调用会报错。用完直接让 GC 回收即可。
- **JSON 字段**：`tags` 和 `images` 存 JSON 字符串，读写时手动 `JSON.stringify/parse`（见 `lib/storage/notes.ts` 中的 helper）
- **测试 teardown**：`closeDb()` 关闭连接并清空单例，供测试文件在 `afterEach` 中调用
- **Migrations**：`runMigrations()` 通过 `PRAGMA user_version` 检测版本，目前只有 001_init

## 环境变量

- **校验**：`lib/env.ts` 用 zod schema 校验，`getEnv()` 懒加载
- **懒代理**：导出 `env` 是一个 Proxy，确保 `import` 模块时不触发校验（避免在测试 setup 前抛错）
- **测试**：`resetEnv()` 清空缓存，配合 `vi.stubEnv()` 在测试中切换环境
- **运行时覆盖**：LLM 配置可从 SQLite settings 表读取并覆盖 `.env` 默认值（`lib/llm/client.ts` 的 `getRuntimeConfig()`）

## 错误码体系

统一在 `lib/errors.ts`：
- `AppError` 类含 `code` + `recoverable` 字段
- `toUserMessage(err)` 将任意错误转成 `{ code, message, recoverable }`
- `USER_FACING_MESSAGES` 是中文兜底文案映射表
- API 路由统一返回 `{ ok: false, error: { code, message, recoverable } }` 格式

## 测试

- **配置**：`vitest.config.ts`，globals: true，environment: happy-dom，setupFiles: `./tests/setup.ts`
- **覆盖率**：阈值 70%（行），排除 `scripts/`、`components/ui/`、`app/`、`tests/`、`**/*.d.ts`、`**/*.config.*`
- **Setup 文件**：`tests/setup.ts` 抑制 `node:sqlite` experimental warning，每测试前 `vi.unstubAllEnvs()`
- **HTTP Mock**：msw 用于 API 集成测试
- **数据库隔离**：测试使用真实 SQLite 内存/文件，通过 `closeDb()` + 删除 `data/` 目录实现隔离

## OpenCLI 命令速查

```bash
# 小红书（已就绪）
opencli xiaohongshu note "<full-url-with-xsec_token>" -f json
opencli xiaohongshu download "<url-or-xhslink>" --output ./cache/<id>

# 1688（已就绪）
opencli 1688 item <offer-id-or-url> -f json
opencli 1688 assets <offer-id-or-url> -f json
opencli 1688 download <offer-id-or-url> --output ./cache/<id>

# 健康检查
opencli doctor
opencli list
```

> 调用前先用健康检查确认：(1) opencli 装了；(2) Browser Bridge 在线；(3) 目标平台已登录。失败时把错误归类到 PRD §9 的 13 个错误码（`E_OPENCLI_NOT_INSTALLED` / `E_BROWSER_BRIDGE_OFFLINE` / `E_NOT_LOGGED_IN` / `E_PLATFORM_CAPTCHA` / `E_LLM_RATE_LIMITED` 等）。

## 前端页面

| 路由 | 文件 | 功能 |
|---|---|---|
| `/` | `app/page.tsx` | P1 主工作台：输入 + SSE 进度 + 编辑器 + 手机预览 |
| `/history` | `app/history/page.tsx` | P2 历史笔记：grid/list 视图、来源 badge、删除 |
| `/note/[id]` | `app/note/[id]/page.tsx` | P3 详情：编辑标题/正文/标签、复制、导出 zip、删除 |
| `/settings` | `app/settings/page.tsx` | P4 设置：LLM 配置、测试连通 |

所有页面都是 `"use client"`，共享 `components/top-bar.tsx` 导航。Toast 用 `sonner`。

## API 路由（13 个 route.ts 文件 = 16 个端点）

```
app/api/
├── generate/route.ts              POST  SSE 主流程
├── generate/rewrite/route.ts      POST  SSE 段落重写
├── notes/route.ts                 GET 列表 / DELETE 清空
├── notes/[id]/route.ts            GET / PATCH / DELETE 单条
├── notes/[id]/export/route.ts     GET  zip 导出单条
├── export-all/route.ts            GET  zip 导出全部
├── healthz/route.ts               GET  系统健康
├── healthz/platforms/route.ts     GET  平台登录态
├── settings/route.ts              GET / PUT  配置
├── settings/test-llm/route.ts     POST  测试 LLM 连通
├── stats/route.ts                 GET  使用统计
├── images/[...path]/route.ts      GET  图片代理（防路径遍历）
└── docs/route.ts                  GET  内嵌 Swagger UI
```

Swagger 文档在线地址：`http://localhost:3000/api/docs`

## 文档导航

`doc/` 目录下有完整规格文档：

| 文档 | 用途 | 何时读 |
|---|---|---|
| `doc/需求文档.md` | 产品需求 v1.0 | 改需求 / 评估范围 |
| `doc/PRD.md` | 详细 PRD：用户故事、用户旅程、错误码矩阵 | 产品语义来源 |
| `doc/技术方案.md` | 技术选型、数据模型、模块设计、目录树 | 架构参考（注意与代码实际差异） |
| `doc/后端接口设计文档.md` | 16 个 REST/SSE 接口契约 | 写或改 API 时 |
| `doc/前端页面设计.md` | 4 页面 + 组件 + 颜色系统 | 写或改页面时 |
| `doc/开发计划.md` | TDD 任务卡（M0-M7） | 执行节奏 |
| `doc/测试用例.md` | 单元 + 集成 + UI + E2E 用例 | 写测试时 |
| `doc/验收标准.md` | 用户视角验收 | 验收 / 自检 |

> **遇到分歧时优先级**：
> - 产品语义：`需求文档` → `PRD` → `验收标准`
> - 接口契约：`后端接口设计文档.md` 是唯一权威
> - 页面规范：`前端页面设计.md` 是唯一权威

## AGENTS.md

```
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure
may all differ from your training data. Read the relevant guide in
node_modules/next/dist/docs/ before writing any code. Heed deprecation notices.
```

Next.js 16 与训练数据中的版本有 breaking changes。写路由、配置文件、API 前先看 `node_modules/next/dist/docs/` 里的对应 guide。
