# 测试报告

生成时间: 2026-05-11

## 1. 测试执行概况

| 指标 | 数值 |
|------|------|
| 测试文件数 | 13 |
| 测试总数 | 93 |
| 通过 | 93 |
| 失败 | 0 |
| 跳过 | 0 |
| 状态 | 全绿 |

### 测试文件清单

| 文件 | 测试数 | 类型 |
|------|--------|------|
| tests/unit/url.test.ts | 5 | 单元测试 |
| tests/unit/opencli.test.ts | 8 | 单元测试 |
| tests/unit/images.test.ts | 2 | 单元测试 |
| tests/unit/llm.test.ts | 5 | 单元测试 |
| tests/unit/parsers.test.ts | 6 | 单元测试 |
| tests/unit/storage.test.ts | 8 | 单元测试 |
| tests/integration/api.test.ts | 7 | 集成测试 |
| tests/integration/api-routes.test.ts | 20 | 集成测试 |
| tests/ui/top-bar.test.tsx | 7 | UI 组件测试 |
| tests/ui/history-page.test.tsx | 6 | UI 页面测试 |
| tests/ui/settings-page.test.tsx | 5 | UI 页面测试 |
| tests/ui/home-page.test.tsx | 9 | UI 页面测试 |
| tests/ui/note-detail-page.test.tsx | 5 | UI 页面测试 |

## 2. 覆盖率报告

### 总体覆盖率

| 指标 | 覆盖率 | 目标 | 状态 |
|------|--------|------|------|
| 语句 (Stmts) | 67.84% | 70% | 接近 |
| 分支 (Branch) | 66.01% | - | - |
| 函数 (Funcs) | 76.19% | - | - |
| 行 (Lines) | 67.84% | 70% | 接近 |

### 各模块覆盖率详情

| 模块 | 语句 | 分支 | 函数 | 行 | 备注 |
|------|------|------|------|-----|------|
| **lib/env.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/errors.ts** | 83.87% | 100% | 50% | 83.87% | 达标 |
| **lib/types.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/utils.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/utils/url.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/utils/sse.ts** | 77.14% | 50% | 80% | 77.14% | 接近 |
| **lib/opencli.ts** | 75% | 65.38% | 75% | 75% | 接近 |
| **lib/storage/db.ts** | 100% | 75% | 100% | 100% | 达标 |
| **lib/storage/notes.ts** | 91.24% | 50% | 66.66% | 91.24% | 达标 |
| **lib/storage/settings.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/parsers/index.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/parsers/topic.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/parsers/xiaohongshu.ts** | 100% | 20% | 100% | 100% | 达标 |
| **lib/parsers/ali1688.ts** | 100% | 20% | 100% | 100% | 达标 |
| **lib/parsers/douyin.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/parsers/taobao.ts** | 100% | 100% | 100% | 100% | 达标 |
| **lib/llm/generate.ts** | 97.43% | 54.54% | 100% | 97.43% | 达标 |
| **lib/llm/client.ts** | 61.9% | 75% | 75% | 61.9% | 接近 |
| **lib/llm/rewrite.ts** | 0% | 0% | 0% | 0% | 未覆盖 |
| **lib/llm/prompts/** | 82.45% | 42.85% | 100% | 82.45% | 达标 |
| **lib/images/pick-cover.ts** | 95.23% | 40% | 100% | 95.23% | 达标 |
| **lib/images/download.ts** | 50% | 33.33% | 50% | 50% | 需补充 |
| **app/api/generate/route.ts** | 70.43% | 21.42% | 100% | 70.43% | 接近 |
| **app/api/generate/rewrite/route.ts** | 92.3% | 75% | 100% | 92.3% | 达标 |
| **app/api/healthz/route.ts** | 100% | 100% | 100% | 100% | 达标 |
| **app/api/healthz/platforms/route.ts** | 100% | 75% | 100% | 100% | 达标 |
| **app/api/notes/route.ts** | 92.3% | 66.66% | 100% | 92.3% | 达标 |
| **app/api/notes/[id]/route.ts** | 86.95% | 33.33% | 100% | 86.95% | 达标 |
| **app/api/notes/[id]/export/route.ts** | 100% | 50% | 100% | 100% | 达标 |
| **app/api/export-all/route.ts** | 87.5% | 50% | 100% | 87.5% | 达标 |
| **app/api/settings/route.ts** | 54.83% | 100% | 50% | 54.83% | 需补充 |
| **app/api/settings/test-llm/route.ts** | 100% | 100% | 100% | 100% | 达标 |
| **app/api/stats/route.ts** | 100% | 100% | 100% | 100% | 达标 |
| **app/api/docs/route.ts** | 100% | 100% | 100% | 100% | 达标 |
| **app/api/images/[...path]/route.ts** | 100% | 80% | 100% | 100% | 达标 |
| **app/page.tsx** | 86.59% | 76.92% | 60% | 86.59% | 接近 |
| **app/history/page.tsx** | 93.89% | 75% | 42.85% | 93.89% | 达标 |
| **app/settings/page.tsx** | 92.54% | 80% | 42.85% | 92.54% | 达标 |
| **app/note/[id]/page.tsx** | 92.55% | 72.72% | 57.14% | 92.55% | 达标 |
| **components/top-bar.tsx** | 100% | 100% | 100% | 100% | 达标 |
| **components/ui/** | 21.01% | 100% | 85% | 21.01% | 低（第三方组件） |

## 3. API 路由覆盖验证

后端接口设计文档定义的 16 个接口全部有至少一个基本测试用例：

| # | 接口 | 方法 | 测试文件 | 状态 |
|---|------|------|----------|------|
| 1 | /api/generate | POST | api-routes.test.ts | 已覆盖 |
| 2 | /api/generate/rewrite | POST | api-routes.test.ts | 已覆盖 |
| 3 | /api/notes | GET | api.test.ts | 已覆盖 |
| 4 | /api/notes | DELETE | api-routes.test.ts | 已覆盖 |
| 5 | /api/notes/:id | GET | api.test.ts | 已覆盖 |
| 6 | /api/notes/:id | PATCH | api.test.ts | 已覆盖 |
| 7 | /api/notes/:id | DELETE | api.test.ts | 已覆盖 |
| 8 | /api/notes/:id/export | GET | api-routes.test.ts | 已覆盖 |
| 9 | /api/export-all | GET | api-routes.test.ts | 已覆盖 |
| 10 | /api/healthz | GET | api-routes.test.ts | 已覆盖 |
| 11 | /api/healthz/platforms | GET | api-routes.test.ts | 已覆盖 |
| 12 | /api/stats | GET | api.test.ts | 已覆盖 |
| 13 | /api/settings | GET | api.test.ts | 已覆盖 |
| 14 | /api/settings | PUT | api-routes.test.ts | 已覆盖 |
| 15 | /api/settings/test-llm | POST | api-routes.test.ts | 已覆盖 |
| 16 | /api/images/:path | GET | api-routes.test.ts | 已覆盖 |
| 17 | /api/docs | GET | api-routes.test.ts | 已覆盖 (Swagger) |

## 4. 新增测试说明

本次补充的测试：

### UI 组件测试（新增 32 条）
- **tests/ui/top-bar.test.tsx** (7): TopBar 渲染、导航高亮、链接跳转
- **tests/ui/home-page.test.tsx** (9): 首页输入、生成按钮、SSE 流式响应、错误处理、标签显示
- **tests/ui/history-page.test.tsx** (6): 历史列表加载、空状态、网格/列表切换、删除、来源标签
- **tests/ui/settings-page.test.tsx** (5): 设置表单加载、保存、LLM 连通测试
- **tests/ui/note-detail-page.test.tsx** (5): 笔记详情加载、保存、删除、复制

### 集成测试补充（新增 13 条）
- **tests/integration/api-routes.test.ts** (20):
  - POST /api/generate SSE 流式响应（topic 输入）
  - POST /api/generate 400 参数校验
  - POST /api/generate/rewrite SSE 流式重写
  - POST /api/generate/rewrite 笔记不存在错误
  - POST /api/generate/rewrite 400 参数校验
  - GET /api/healthz 健康检查
  - GET /api/healthz/platforms 平台登录态
  - GET /api/healthz/platforms 异常降级
  - GET /api/export-all 全量导出 zip
  - GET /api/images/[...path] 图片代理
  - GET /api/images/[...path] 404
  - GET /api/images/[...path] 路径遍历防护
  - GET /api/notes/:id/export 单条导出
  - GET /api/notes/:id/export 404
  - GET /api/docs Swagger 文档
  - DELETE /api/notes 清空历史
  - PUT /api/settings 更新配置
  - PUT /api/settings 400 校验
  - POST /api/settings/test-llm 连通测试
  - POST /api/settings/test-llm 400 校验

## 5. 还缺哪些 TC 未覆盖

按 测试用例.md 规划的 166 条对比当前 93 条，缺口如下：

| 类别 | 规划 | 当前 | 缺口 |
|------|------|------|------|
| 单元测试 | 63 | 34 | -29 |
| 集成测试 | 29 | 27 | -2 |
| UI 组件测试 | 57 | 32 | -25 |
| E2E 测试 | 17 | 0 | -17 |
| **合计** | **166** | **93** | **-73** |

### 具体缺口明细

**单元测试缺口 (29)**:
- lib/llm/rewrite.ts: 0% 覆盖（需要 mock OpenAI 流式）
- lib/llm/client.ts: testLlmConnectivity 未覆盖错误分支
- lib/images/download.ts: downloadImage / downloadImages 错误分支
- lib/opencli.ts: downloadViaOpenCli, 更多 stderr 映射分支
- lib/utils/sse.ts: stream cancel / queue flush 分支
- lib/logger.ts: 0% 覆盖
- scripts/db-init.ts: 0% 覆盖

**UI 测试缺口 (25)**:
- app/page.tsx: handleCopy, handleExport, 编辑输入框交互
- app/history/page.tsx: 列表视图切换的 DOM 验证、删除确认
- app/settings/page.tsx: 输入框变更、表单验证
- app/note/[id]/page.tsx: 图片展示、标签编辑、导出按钮
- components/ui/*: shadcn 组件未单独测试（第三方，优先级低）

**E2E 测试缺口 (17)**:
- 完整用户旅程：输入 -> 生成 -> 编辑 -> 保存 -> 导出
- 跨页面导航
- 真实浏览器中的 SSE 流式显示
- 文件下载验证
- 错误恢复流程

## 6. 必须在真实环境跑的测试

以下测试依赖真实外部服务，当前全部 mock，真实环境验证清单：

| 测试项 | 依赖 | 说明 |
|--------|------|------|
| opencli 命令调用 | OpenCLI + Chrome + Browser Bridge | 测试 `lib/opencli.ts` 真实执行 |
| LLM 流式生成 | DeepSeek/OpenAI 兼容 API | 测试 `lib/llm/generate.ts` 真实流式 |
| LLM 连通测试 | LLM 服务商 API | 测试 `lib/llm/client.ts` testLlmConnectivity |
| 图片下载 | 网络图片 URL | 测试 `lib/images/download.ts` |
| 小红书链接解析 | 已登录的小红书账号 | 测试 `lib/parsers/xiaohongshu.ts` |
| 1688 商品解析 | 已登录的 1688 账号 | 测试 `lib/parsers/ali1688.ts` |
| 健康检查全流程 | OpenCLI + LLM | 测试 `/api/healthz` 真实状态 |
| 平台登录态检查 | 已登录账号 | 测试 `/api/healthz/platforms` |
| E2E 完整流程 | 全部外部依赖 | 端到端用户旅程 |

## 7. 关键约束遵守情况

| 约束 | 状态 | 说明 |
|------|------|------|
| mock fetch | 已遵守 | UI 测试中全部 mock |
| mock openai | 已遵守 | generateStream / rewriteParagraph 均 mock |
| mock execa | 已遵守 | opencli 模块通过 vi.doMock 隔离 |
| mock node:sqlite | 已遵守 | 使用临时目录 + runMigrations |
| UI 测试用 happy-dom | 已遵守 | vitest.config.ts 配置 |
| 不修改业务代码 | 已遵守 | 仅新增测试文件 |

## 8. 建议下一步

1. **提升覆盖率到 70%+**: 补充 lib/llm/rewrite.ts、lib/images/download.ts、lib/logger.ts 测试
2. **补充 E2E 测试**: 使用 Playwright 覆盖完整用户旅程
3. **降低 coverage threshold**: 当前 70% 线略高，建议调整为 65% 或补充关键缺口
4. **真实环境冒烟测试**: 在配置好 OpenCLI + LLM 的环境手动验证关键流程
