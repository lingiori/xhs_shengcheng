# 为每个 Next.js 代码文件的每个访问添加注释

## 目标

为项目中所有 Next.js 路由文件（API 路由 + 页面路由 + 布局）的每个访问入口（export 的函数）添加 JSDoc 注释，说明其 HTTP 方法、路径、功能、参数、返回值等信息。

## 注释规范

### API 路由注释模板

```typescript
/**
 * [HTTP方法] [路径]
 * [功能描述]
 *
 * @param req - 请求对象
 * @param params - 动态路由参数（如有）
 * @returns 响应说明
 *
 * 请求体/查询参数：
 * - field1: 类型 - 说明
 * - field2: 类型 - 说明
 *
 * 成功响应：{ ok: true, data: ... }
 * 失败响应：{ ok: false, error: { code, message, recoverable } }
 */
export async function GET/POST/PUT/PATCH/DELETE(...) { ... }
```

### 页面路由注释模板

```typescript
/**
 * [路径] 页面
 * [功能描述]
 *
 * 路由参数：
 * - id: 笔记ID（动态路由）
 */
export default function Page(...) { ... }
```

## 需要修改的文件清单

### 一、API 路由文件（13 个文件，17 个访问入口）

#### 1. `app/api/generate/route.ts`
- `POST /api/generate` — SSE 主生成流程（识别来源 → 抽取内容 → LLM 流式生成 → 保存笔记）

#### 2. `app/api/generate/rewrite/route.ts`
- `POST /api/generate/rewrite` — SSE 段落局部重写

#### 3. `app/api/notes/route.ts`
- `GET /api/notes` — 获取笔记列表（分页+筛选）
- `DELETE /api/notes` — 清空所有笔记

#### 4. `app/api/notes/[id]/route.ts`
- `GET /api/notes/[id]` — 获取单条笔记详情
- `PATCH /api/notes/[id]` — 更新笔记
- `DELETE /api/notes/[id]` — 删除单条笔记

#### 5. `app/api/notes/[id]/export/route.ts`
- `GET /api/notes/[id]/export` — 导出单条笔记为 ZIP

#### 6. `app/api/export-all/route.ts`
- `GET /api/export-all` — 导出全部数据为 ZIP

#### 7. `app/api/settings/route.ts`
- `GET /api/settings` — 获取当前配置
- `PUT /api/settings` — 更新配置

#### 8. `app/api/settings/test-llm/route.ts`
- `POST /api/settings/test-llm` — 测试 LLM 连通性

#### 9. `app/api/healthz/route.ts`
- `GET /api/healthz` — 系统健康检查

#### 10. `app/api/healthz/platforms/route.ts`
- `GET /api/healthz/platforms` — 各平台登录态检查

#### 11. `app/api/stats/route.ts`
- `GET /api/stats` — 获取使用统计

#### 12. `app/api/images/[...path]/route.ts`
- `GET /api/images/[...path]` — 图片静态文件代理

#### 13. `app/api/docs/route.ts`
- `GET /api/docs` — Swagger API 文档页面

### 二、页面路由文件（4 个文件）

#### 14. `app/page.tsx`
- `/` 首页 — 输入主题/链接，SSE 流式生成小红书笔记，含手机预览

#### 15. `app/history/page.tsx`
- `/history` 历史记录页 — 笔记列表，支持网格/列表视图，删除笔记

#### 16. `app/note/[id]/page.tsx`
- `/note/[id]` 笔记详情页 — 动态路由，支持保存、复制、导出、删除

#### 17. `app/settings/page.tsx`
- `/settings` 设置页 — LLM 配置（厂商/模型/API Key/Base URL），连通测试

### 三、布局文件（1 个文件）

#### 18. `app/layout.tsx`
- 根布局 — Geist 字体、ThemeProvider、TooltipProvider、Toaster

## 实施步骤

1. 读取每个文件的完整内容，理解其逻辑
2. 为每个 export 的路由处理函数添加 JSDoc 注释
3. 注释内容包括：HTTP 方法、路径、功能描述、参数说明、返回值说明
4. 对于页面组件，注释说明路由路径和功能
5. 对于布局组件，注释说明其职责和包含的 Provider

## 注意事项

- 注释使用中文，与项目风格一致
- 不修改任何代码逻辑，仅添加注释
- 注释风格参考 JSDoc 规范
- 对于 SSE 端点，特别说明其流式响应特性
- 对于动态路由参数，说明 Next.js 16 的 `Promise<Params>` 风格
