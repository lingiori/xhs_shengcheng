# 小红书笔记智能生成助手 — 产品需求文档（PRD）

> 文档版本：v1.0 · 2026-05-08
> 关联文档：[`./需求文档.md`](./需求文档.md) · [`./技术方案.md`](./技术方案.md)
> 文档状态：Draft · 待评审

## 修订记录

| 版本 | 日期 | 作者 | 变更 |
|---|---|---|---|
| v1.0 | 2026-05-08 | — | 首版，对 `需求文档.md` 的细化与可执行化 |

---

## 0. 阅读指南

| 关注点 | 直接读 |
|---|---|
| "我们到底要做什么" | §1 概览 + §2 用户 |
| "页面长什么样、怎么交互" | §3 信息架构 + §4 旅程 + §5 模块规格 |
| "字段叫什么、接口怎么定" | §7 数据 + §8 接口 |
| "怎么开干、什么时候交付" | §11 开发流程 + §12 测试 |
| "出错怎么办" | §9 错误矩阵 + §13 上线 |

---

## 1. 产品概览

### 1.1 一句话定位
> 一款本地 B/S 工具，把"主题"或"参考链接"一键转化成符合小红书调性的图文笔记。

### 1.2 价值主张
- **降本**：把从灵感到成稿的耗时从 30–60 分钟压缩到 1–2 分钟
- **保质**：内置小红书风格 prompt + few-shots，避免"AI 味"
- **合规**：本地部署，复用浏览器登录态，凭据不出本机

### 1.3 关键指标（北极星）
- **首版完成率**：用户从输入到看到完整笔记的会话完成率 ≥ 90%
- **采纳率**：用户最终复制 / 导出的笔记占生成笔记的比例 ≥ 60%
- **重新生成次数**：单笔记平均不超过 1.5 次

> 单用户本地工具，指标以"主观可达性"为主，不做严格埋点上报，数据存本地 SQLite 供用户自查。

---

## 2. 用户与场景

### 2.1 用户画像

#### Persona A：副业创作者「小柔」
- 28 岁女性，互联网公司白领，下班做美妆 / 穿搭笔记
- 周更 3–5 篇，写作占晚上 1–2 小时
- 痛点：经常对着空白发呆，参考别人作品又怕"撞稿"
- 期望："我看到一篇好笔记，能不能 1 分钟生成一篇我自己风格的？"

#### Persona B：电商运营「老王」
- 34 岁男性，小型电商团队负责人
- 每天要给店铺商品产出 5–10 条种草笔记
- 痛点：商品页是冰冷的卖点列表，转化成种草文案要逐个想角度
- 期望："粘 1688 链接进去就能批量出稿"

#### Persona C：MCN 内容编辑「Tina」
- 26 岁女性，MCN 公司的内容主管
- 给旗下 KOL 提供文案模板和初稿
- 痛点：一个 KOL 一个风格，prompt 难维护
- 期望："能不能让我自己改 prompt 模板，每个达人一套？"（→ V2 多模板需求）

### 2.2 用户故事总览（按优先级）

| ID | 故事 | 优先级 |
|---|---|---|
| US-01 | 作为创作者，我想输入一个主题词，得到一篇结构完整的小红书笔记 | P0 |
| US-02 | 作为创作者，我想粘贴一篇小红书笔记链接，得到一篇风格独立的改写版 | P0 |
| US-03 | 作为运营，我想粘贴 1688 商品链接，得到带商品图的种草笔记 | P0 |
| US-04 | 作为创作者，我想看到生成进度，知道当前在抽取还是在写正文 | P0 |
| US-05 | 作为创作者，我想边看预览边改文字，所见即所得 | P0 |
| US-06 | 作为创作者，我想拖拽图片调整顺序，自己定哪张做封面 | P0 |
| US-07 | 作为创作者，我想一键复制全文 + 一键打包下载图片 | P0 |
| US-08 | 作为创作者，我想看到我之前写的稿，能恢复编辑 | P1 |
| US-09 | 作为开发者 / 重度用户，我想换 LLM 厂商，UI 内可视化配置 | P1 |
| US-10 | 作为创作者，当工具坏了（OpenCLI 没装、Chrome 没登录、key 失效），我想被清晰告知怎么修 | P0 |
| US-11 | 作为创作者，我想对正文中的某一段单独要求重新写 | P1 |
| US-12 | 作为运营，我想批量处理多个商品链接 | V2 |
| US-13 | 作为创作者，我想直接粘抖音链接转图文 | V2 |

### 2.3 使用频次预估

| 用户类型 | 每日生成笔记次数 | 单次会话时长 |
|---|---|---|
| 副业创作者 | 1–3 | 5–15 min |
| 电商运营 | 5–20 | 30–90 min |
| MCN 编辑 | 10–50 | 1–3 h |

> 影响：**历史抽屉、批量、模板**这些功能的优先级与上述频次相关；MVP 只覆盖 1–3 次场景，批量留 V2。

---

## 3. 信息架构

### 3.1 站点地图

```
/                           主工作台（输入 + 预览）
/settings                   设置页（LLM、路径、自检）
/history                    历史列表（也可由抽屉打开）
/note/[id]                  单篇笔记详情（编辑）
```

### 3.2 主工作台布局（线框）

```
┌──────────────────────────────────────────────────────────────────────┐
│ TopBar                                                                │
│ ┌──────────┐                                ┌─────┐ ┌──────┐ ┌─────┐ │
│ │ Logo     │                                │ 历史 │ │ 设置 │ │ 状态 │ │
│ └──────────┘                                └─────┘ └──────┘ └─────┘ │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ 输入框                                                          │ │
│  │ ┌─────────────────────────────────────────────────┐  ┌───────┐ │ │
│  │ │ 粘贴链接或输入主题…                              │  │ 生成  │ │ │
│  │ └─────────────────────────────────────────────────┘  └───────┘ │ │
│  │ 类型：[主题] · 字数 12 / 200                                    │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ┌─────────────────────────────┐  ┌──────────────────────────────┐  │
│  │ 左：进度 + 编辑器           │  │ 右：仿小红书预览              │  │
│  │                              │  │  ┌──────────────────────┐    │  │
│  │ ▶ 已识别：1688 商品          │  │  │ 手机壳容器           │    │  │
│  │ ▶ 抽取中… 6 张图             │  │  │ ┌────────────────┐  │    │  │
│  │ ▶ 生成中…                    │  │  │ │  封面图 3:4     │  │    │  │
│  │                              │  │  │ │  + 文字浮层    │  │    │  │
│  │ [标题输入框]                 │  │  │ └────────────────┘  │    │  │
│  │ [正文 markdown 编辑]         │  │  │ ─ 标题 ─           │    │  │
│  │ [标签 chip 输入]             │  │  │ 正文段落…         │    │  │
│  │                              │  │  │ #标签 #标签       │    │  │
│  │ [图集网格：拖拽排序 + 选封面]│  │  └──────────────────────┘    │  │
│  │                              │  │                              │  │
│  │ ┌──────┐ ┌──────┐ ┌──────┐  │  │  [复制全文] [打包下载]       │  │
│  │ │重生成│ │保存草稿│ │定稿│  │  │                              │  │
│  │ └──────┘ └──────┘ └──────┘  │  │                              │  │
│  └─────────────────────────────┘  └──────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

> 桌面端宽度 ≥ 1280px 用左右分栏；< 1280px 单列堆叠（编辑在上、预览在下）。

### 3.3 导航流程

```
首次启动 ──► 自检弹窗（OpenCLI/Chrome/key）──► [全部就绪] ──► 主工作台
                                              │
                                              └─[有缺失]──► 引导卡片（一步步修复）
                                                          │
                                                          └──► 主工作台（带顶部 banner）

主工作台 ──► [输入] ──► [生成中] ──► [完成] ──► [编辑] ──► [复制/导出]
              │                                  │
              │                                  ├──► [保存为草稿] ──► 历史
              │                                  └──► [重新生成]   ──► 生成中
              │
              └──► [失败] ──► 错误卡片 + 修复建议 + [重试]
```

---

## 4. 端到端用户旅程

### 4.1 旅程一：主题驱动写作（Persona A · 小柔）

| 步骤 | 用户行为 | 系统响应 | 时间预算 |
|---|---|---|---|
| 1 | 打开 http://localhost:3000 | 自检通过，显示主工作台 | <1s |
| 2 | 输入框输入"夏日防晒攻略" | 类型 chip 显示"主题"，字数提示 12/200 | 即时 |
| 3 | 点击"生成" | 进度条进入"识别 ✓"→"生成中"；流式 token 实时显示在编辑器 | 1–5s 首 token |
| 4 | 边看边等 | 标题 → 正文 → 标签依次出现；文字生成完成后自动调用豆包文生图（进度显示"生成配图 n/N"）；右侧预览同步渲染 | 全部 ≤ 90s |
| 5 | 改两处文案 | 编辑器修改，预览实时更新 | 即时 |
| 6 | 点"复制全文" | toast 提示已复制 | 即时 |
| 7 | 关闭页面 | 草稿自动保存到历史 | — |

### 4.2 旅程二：参考小红书笔记改写（Persona A · 小柔）

| 步骤 | 用户行为 | 系统响应 | 时间预算 |
|---|---|---|---|
| 1 | 微信复制链接 `https://xhslink.com/a/xxxx` | — | — |
| 2 | 粘贴到输入框 | 类型 chip → "小红书参考"，URL 校验通过 | 即时 |
| 3 | 点击"生成" | 进度："识别 ✓"→"抽取中…（用 Chrome 打开小红书标签页）" | 5–15s |
| 4 | 抽取完成 | 进度："抽取 ✓ 共 9 张图，标签 5 个"；右侧预览开始展示原图集占位 | — |
| 5 | 等生成 | 同 4.1 步骤 4 | ≤ 90s 总 |
| 6 | 拖拽图集顺序 | 预览实时更新 | 即时 |
| 7 | 点"打包下载" | 浏览器下载 `note-{id}.zip`，含 `note.txt` + 全部图片 | <2s |

### 4.3 旅程三：1688 商品种草（Persona B · 老王）

同 4.2，区别：
- 抽取产物为商品标题、卖点、价格、主图、SKU 图
- LLM 用 `from_product` 模板生成种草文案
- 标签会带品类词（如"#家居好物 #收纳神器"）

### 4.4 异常旅程

| 异常点 | 系统响应 | 用户操作 |
|---|---|---|
| OpenCLI 未安装 | 自检失败，弹"安装 OpenCLI"卡片，给一行命令 | 复制命令、终端执行 |
| Chrome 未启动 | 抽取阶段失败，提示"请打开 Chrome" | 打开 Chrome → 重试 |
| 未登录目标平台 | 抽取失败，提示"请在 Chrome 中登录 xiaohongshu.com 后重试" | 登录 → 重试 |
| 平台风控 / 滑块 | 抽取失败，"目标页面有验证码，请在 Chrome 手动通过后重试" | 手动通过 → 重试 |
| LLM 限流 | 生成失败，提示"模型限流（429），稍后重试或切换模型" + [重试] [去设置] | 重试 / 切模型 |
| LLM 返回非 JSON | 后端宽松解析，仍失败则报"生成结果异常，请重试" | 重试 |
| 网络中断 | SSE 断开，前端提示"连接中断"，自动重连一次 | — |
| 图片下载失败 | 单图失败用占位，整体不阻塞，UI 提示"3/9 图片下载失败" | 可重试单图 |

---

## 5. 功能模块详细规格

> 编号沿用 `需求文档.md` 的 F1–F7，子功能进一步拆分到 F1.1.x 等。

### 模块 F1：输入与识别

#### F1.1 输入框
- **类型**：单行 → 自动膨胀为多行（最多 4 行高），超出滚动
- **占位文案**：`粘贴链接或输入主题…`
- **支持输入**：
  - 纯文本（10 ≤ 字数 ≤ 200，过短/过长有提示）
  - 单条 URL（不接受多条）
- **校验**：
  - 文本：trim 后长度 < 10 → 灰色提示"主题至少 10 个字"
  - URL：正则识别协议头，错误协议提示"链接格式不对"
- **快捷键**：Cmd/Ctrl + Enter 触发生成

##### 验收 AC-F1.1
- [ ] 粘贴 `https://xhslink.com/a/xxx` 后，类型 chip 立即显示"小红书参考"
- [ ] 粘贴 `xxx not a url` 后，chip 显示"主题"
- [ ] 输入 5 字时按生成，按钮 disabled，旁边提示"主题至少 10 个字"

#### F1.2 类型识别 chip
- **位置**：输入框正下方左侧
- **状态**：
  - `主题`（灰）
  - `小红书参考`（红）
  - `1688 商品`（橙）
  - `抖音参考`（V2，黑）
  - `淘宝商品`（V2，橙）
  - `不支持的链接`（红边框）

#### F1.3 字数计数
- **位置**：输入框正下方右侧
- **格式**：`{当前}/{上限}`，上限 = 文本 200 / URL 500

#### F1.4 生成按钮
- **状态机**：`空闲 → 校验 → 生成中 → 空闲`
- **生成中**：变为"取消生成"，点击则中断 SSE 并清理图片缓存

##### 验收 AC-F1.4
- [ ] 输入有效，点生成 → 按钮变"取消生成"
- [ ] 生成中点"取消" → 任务停止，已下载的图片被清理，输入框可再次操作

---

### 模块 F2：内容抽取

#### F2.1 主题抽取（直通）
直接构造空 `MaterialPack`（仅含 `rawInput`），跳过 OpenCLI。

#### F2.2 小红书抽取
- **命令**：`opencli xiaohongshu note <url> -f json` + `opencli xiaohongshu download <url> --output <dir>`
- **抽取字段**：原标题、原正文、标签、作者昵称、点赞数（仅展示）、图集
- **特殊处理**：`xhslink` 短链由 OpenCLI 自动跳转，无需自处理
- **超时**：单次命令 60s，整体 90s

##### 验收 AC-F2.2
- [ ] 任意小红书图文笔记链接（短链或长链）能成功抽取
- [ ] 视频笔记暂不支持，明确提示"暂不支持视频笔记"
- [ ] 抽取结果中图片本地路径相对 `data/images/{noteId}/` 排列

#### F2.3 1688 抽取
- **命令**：`opencli 1688 item <url> -f json` + `opencli 1688 assets <url> -f json` + `opencli 1688 download <url> --output <dir>`
- **抽取字段**：商品标题、价格区间、起订量、卖点、主图、SKU 图、详情图
- **筛图**：详情页可能 30+ 图，前 12 张优先

##### 验收 AC-F2.3
- [ ] `https://detail.1688.com/offer/xxx.html` 能抽取出至少标题、价格、3 张主图
- [ ] 商品下架的链接，提示"商品已下架或无访问权限"

#### F2.4 抽取错误体系
统一在 `lib/errors.ts` 定义错误码：

| 错误码 | 含义 | 用户提示 | 修复路径 |
|---|---|---|---|
| `E_OPENCLI_NOT_INSTALLED` | opencli 命令找不到 | "未检测到 OpenCLI" | 复制安装命令 |
| `E_BROWSER_BRIDGE_OFFLINE` | Bridge 扩展未连接 | "Chrome 扩展未连接" | 打开 Chrome 检查扩展 |
| `E_NOT_LOGGED_IN` | 平台未登录态 | "请在 Chrome 登录 xxx" | 一键打开目标站点 |
| `E_PLATFORM_CAPTCHA` | 风控验证 | "页面有验证码" | 提示用户手动通过 |
| `E_INVALID_URL` | 链接无法解析 | "链接格式不对或已失效" | — |
| `E_TIMEOUT` | 抽取超时 | "抽取超时，请重试" | 重试 / 切链接 |
| `E_UNKNOWN_PARSE` | 其他抽取错误 | "抽取失败：{message}" | 重试 |

---

### 模块 F3：内容生成

#### F3.1 输出结构（严格 JSON）

```json
{
  "title": "string，含 emoji，≤ 30 字",
  "body": "string，markdown，3–6 段，每段空行分隔",
  "tags": ["string", "..."],
  "imagePrompts": ["string，每条 1–2 句文生图画面描述", "..."],
  "coverSuggestion": {
    "imageIndex": 0,
    "reason": "string，简短"
  }
}
```

#### F3.2 Prompt 三套模板

| 模板 | 触发条件 | 关键差异 |
|---|---|---|
| `from_topic` | sourceType === topic | 仅基于主题词扩写；**必须产出 `imagePrompts`**（3 条画面描述） |
| `from_xhs_ref` | sourceType === xiaohongshu | 给 LLM 原素材，要求"保留主题、换骨改写"；**可选产出 `imagePrompts`** |
| `from_product` | sourceType === ali1688 | 给 LLM 商品素材，要求"种草向"；**可选产出 `imagePrompts`** |

每套模板 = `system.ts` 公共部分 + `compose.ts` 特化部分 + `few-shots.ts` 6 条品类示例。

#### F3.3 流式输出
- 后端：OpenAI SDK `stream: true`，将 delta token 逐条经 SSE 推到前端
- 前端：实时把 chunk 拼到 buffer，标题 / 正文 / 标签按"流式 JSON 解析"分别就位

#### F3.4 重新生成

| 操作 | 行为 |
|---|---|
| 全文重生成 | 用同样的 MaterialPack 重新调 LLM，保留图集 |
| 仅标题重生成 | 在 prompt 里要求"只产出 title，其他不变" |
| 仅正文重生成 | 同上，only body |
| 仅标签重生成 | 同上 |
| 段落级重写 | 用户在编辑器选中一段右键"重写"，prompt 携带原段落 + "保持上下文一致" |

##### 验收 AC-F3.4
- [ ] 全文重生成不会清空已下载图片
- [ ] 段落重写不会改动其他段落

---

### 模块 F4：图片处理

#### F4.1 源图片下载（链接模式）
- 由 parser 阶段调 `opencli ... download` 完成
- 仅在小红书 / 1688 链接模式下触发；主题模式跳过
- 落地到 `data/images/{noteId}/{index}.{ext}`，按抽取顺序编号
- 元数据（文件大小、宽高）写到 `data/images/{noteId}/meta.json`

#### F4.2 AI 文生图
- **触发场景**：
  - **主题模式（必用）**：无源图，必须生成配图
  - **改写 / 商品模式（可选）**：用户可选择「保留原图」或「原图 + AI 新图」
- **生成流程**：
  1. LLM 生成笔记正文后，同时产出 `imagePrompts: string[]`
  2. 系统通过 `execa` 调 `opencli doubao imagine "<prompt>" --output ./data/images/{noteId}/`
  3. OpenCLI 在已登录豆包的 Chrome 标签页中执行文生图，下载结果
  4. 将生成的图片路径追加到 `imageLocalPaths`，参与图集排序与封面选择
- **生成数量**：主题模式默认 3 张，用户可在设置中调整 1–6 张
- **失败降级**：若豆包未登录、限流或生成失败，自动回退到「建议自配图」占位，不阻塞主流程

#### F4.3 图集网格

```
┌──────┬──────┬──────┐
│ ★1   │  2   │  3   │   ★ = 当前封面
├──────┼──────┼──────┤
│  4   │  5   │  6   │
└──────┴──────┴──────┘
```

- 拖拽：dnd-kit
- 长按 / 右键：「设为封面」「删除」「在文件夹中查看」
- 双击：放大查看

#### F4.4 封面启发式
- 默认：第一张
- 启发式打分：宽度 ≥ 1080 +1，长宽比 ∈ [0.7, 1.3] +1，靠前 +0.5/位
- LLM 也会出 `coverSuggestion.imageIndex`，UI 展示但不强制覆盖用户选择

##### 验收 AC-F4
- [ ] 主题模式下完成生成后，自动调用豆包产出 3 张配图
- [ ] 豆包失败时回退到「建议自配图」占位，不阻塞流程
- [ ] 拖拽后位置 1 自动成为封面（除非用户手动选了别的）
- [ ] 删除图片后封面回退到位置 1
- [ ] 数据库中 cover_image 字段与 UI 当前封面始终一致

---

### 模块 F5：预览与编辑

#### F5.1 仿小红书预览组件
- **容器**：宽 360px 手机壳样式，圆角 24px
- **图集**：3:4 主尺寸，左右滑动指示点（不真做手势）
- **标题**：18px 黑色，1–2 行
- **正文**：14px 灰 #333，行高 22px
- **标签**：行内 chip，下划虚线连接

#### F5.2 编辑器（左栏）

| 字段 | 控件 |
|---|---|
| 标题 | 单行输入，max 30 |
| 正文 | textarea，monospace 字号 14，可分段（按 Shift+Enter 软换行） |
| 标签 | chip input：输入空格或回车确认一项；最多 10 |

#### F5.3 双向同步
编辑器修改 → 通过 Zustand store → 预览组件订阅同一份 state → 即时重渲染
（注意：避免每次按键都触发图片重排）

##### 验收 AC-F5
- [ ] 标题打字，预览同步更新，无肉眼可见延迟
- [ ] 删除某段正文，预览正文区域行数减少
- [ ] 加 1 个标签，预览标签区出现 1 个新 chip

---

### 模块 F6：导出与历史

#### F6.1 复制全文
点击按钮 → 把 `${title}\n\n${body}\n\n${tags.map(t=>`#${t}`).join(' ')}` 写入 clipboard。Toast 反馈。

#### F6.2 打包下载
后端 `/api/notes/:id/export` → archiver 打 zip → 流式返回。
zip 内容：
```
note-{id}.zip
├── note.txt        # 同复制内容
├── note.json       # 完整 GeneratedNote + MaterialPack
└── images/
    ├── 01.jpg
    └── ...
```

#### F6.3 历史抽屉
- 入口：TopBar "历史" 按钮 / 路由 `/history`
- 列表项：缩略封面 + 标题 + 来源类型 + 时间
- 操作：点击进入 `/note/[id]` 编辑；右键删除
- 排序：默认 `created_at DESC`，无搜索（V2 加搜索）

##### 验收 AC-F6
- [ ] 复制内容粘贴到任意编辑器，标题、正文、标签格式正确
- [ ] 解压 zip 后，images/ 内图片按 UI 当前顺序编号
- [ ] 删除历史项，对应图片目录也被清理

---

### 模块 F7：系统设置与自检

#### F7.1 设置页 `/settings`

```
┌────────────────────────────────────────┐
│ LLM 配置                                │
│ 厂商: [DeepSeek ▼]                      │
│ Base URL: [https://api.deepseek.com/v1] │
│ 模型: [deepseek-chat]                   │
│ API Key: [sk-***...***]   [测试连通]    │
├────────────────────────────────────────┤
│ 数据                                    │
│ 数据目录: [./data]   [打开]            │
│ 图片目录: [./data/images]              │
├────────────────────────────────────────┤
│ 健康                                    │
│ ● OpenCLI v1.x.x                       │
│ ● Browser Bridge: 已连接（profile=default）│
│ ● LLM: deepseek 可达                    │
│ [刷新]                                  │
└────────────────────────────────────────┘
```

#### F7.2 自检
- 启动时自动跑一次（`/api/healthz`）
- 任一项异常 → 主页顶部 banner + 设置页"健康"区高亮
- 测试连通性：发一条最短 chat 请求验证 key

#### F7.3 LLM 厂商切换预设
| 厂商 | baseURL | 推荐模型 |
|---|---|---|
| DeepSeek | https://api.deepseek.com/v1 | deepseek-chat |
| Qwen (DashScope) | https://dashscope.aliyuncs.com/compatible-mode/v1 | qwen-plus |
| Kimi (Moonshot) | https://api.moonshot.cn/v1 | moonshot-v1-32k |
| GLM (智谱) | https://open.bigmodel.cn/api/paas/v4 | glm-4-plus |
| 自定义 | 用户填 | 用户填 |

##### 验收 AC-F7
- [ ] 切换厂商后，下次生成走新配置
- [ ] "测试连通"按钮：成功 toast 绿色，失败显示具体错误码
- [ ] 健康检查 banner 在所有问题修复后消失

---

## 6. 关键交互规范

### 6.1 加载态
- **首屏**：骨架屏 200ms
- **生成中**：进度区 + 流式 token 滚动；按钮变"取消生成"
- **抽取中**：进度文案要具体（"已下载 3/9 图"），不能只是"抽取中…"

### 6.2 空态
- **未生成**：左栏显示插画 + "粘贴链接或输入主题，开始生成"
- **历史空**：抽屉显示"还没有草稿"

### 6.3 错误态
- **页面级**：顶部 banner（红 / 黄 / 蓝），可关闭
- **任务级**：进度区下方红框 + 重试按钮
- **字段级**：输入框下方红字

### 6.4 微交互
- 点击复制 → toast「已复制」+ 按钮 250ms 变绿
- 拖拽图片放下 → 100ms 微缩放反馈
- 流式 token 出现 → 字符级淡入

---

## 7. 数据规格

### 7.1 实体关系

```
notes ┬── 1 : N ── images（关系隐含在 notes.images 字段，文件落地到 data/images/{noteId}/）
      └── 1 : 1 ── material_pack（JSON 内嵌字段）

settings（KV 表，存 LLM 配置等单例）
```

### 7.2 字段字典

#### 表 `notes`

| 字段 | 类型 | 必填 | 默认 | 说明 |
|---|---|---|---|---|
| id | TEXT (PK) | ✓ | uuid v4 | 笔记主键 |
| source_type | TEXT | ✓ | — | `topic` / `xiaohongshu` / `ali1688` / `douyin` / `taobao` |
| source_input | TEXT | ✓ | — | 原始输入文本或 URL |
| title | TEXT | ✓ | "" | 标题，含 emoji |
| body | TEXT | ✓ | "" | 正文，markdown |
| tags | TEXT | ✓ | "[]" | JSON array of string |
| cover_image | TEXT | ✗ | NULL | 相对路径 `{noteId}/01.jpg` |
| images | TEXT | ✓ | "[]" | JSON array of relative paths |
| material_pack | TEXT | ✗ | NULL | 完整 MaterialPack JSON |
| llm_provider | TEXT | ✗ | NULL | 生成时所用厂商 |
| llm_model | TEXT | ✗ | NULL | 生成时所用模型 |
| `image_prompts` | TEXT | ✗ | NULL | 文生图提示词，JSON array of string |
| status | TEXT | ✓ | "draft" | `draft` / `finalized` / `archived` |
| created_at | INTEGER | ✓ | now | unix ms |
| updated_at | INTEGER | ✓ | now | unix ms |

#### 表 `settings`

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| key | TEXT (PK) | ✓ | 例如 `llm.provider` |
| value | TEXT | ✓ | JSON-stringified value |

预定义 keys：
- `llm.provider`、`llm.baseUrl`、`llm.model`、`llm.apiKey`
- `paths.dataDir`、`paths.imagesDir`
- `ui.theme`（V2）

### 7.3 状态机：生成任务

```
idle ──[submit]──► validating ──[ok]──► detecting ──► extracting* ──► generating ──► finalizing ──► done
                       │                                  │ │              │
                       └─[fail]─► invalid               cancel cancel    cancel
                                                          │ │              │
                                                          ▼ ▼              ▼
                                                       canceled         canceled

* 主题模式跳过 extracting
```

每次状态变化 → SSE 推 `{ phase, status }` 事件。

---

## 8. 接口契约

### 8.1 `POST /api/generate` (SSE)

**Request**
```json
{
  "input": "string",
  "options": {
    "regenerate": "all | title | body | tags | none",
    "noteId": "string?  // regenerate 时必填"
  }
}
```

**SSE Events**
```
event: progress
data: {"phase":"detect","sourceType":"xiaohongshu"}

event: progress
data: {"phase":"extract","status":"start"}

event: progress
data: {"phase":"extract","status":"progress","downloaded":3,"total":9}

event: progress
data: {"phase":"extract","status":"done","pack":{...MaterialPack}}

event: progress
data: {"phase":"generate","chunk":"..."}

event: progress
data: {"phase":"final","note":{...GeneratedNote},"noteId":"..."}

event: error
data: {"code":"E_NOT_LOGGED_IN","message":"请在 Chrome 登录 xiaohongshu.com 后重试","recoverable":true}
```

### 8.2 笔记 CRUD

| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/notes` | `?limit=20&offset=0` | `{ items: NoteRecord[], total: number }` |
| GET | `/api/notes/:id` | — | `NoteRecord` |
| PATCH | `/api/notes/:id` | `Partial<NoteRecord>` | `NoteRecord` |
| DELETE | `/api/notes/:id` | — | `{ ok: true }` |
| GET | `/api/notes/:id/export` | — | `application/zip` 流 |

### 8.3 健康检查
**GET `/api/healthz`**
```json
{
  "opencli": { "installed": true, "version": "1.2.3" },
  "browserBridge": { "online": true, "profiles": ["default"] },
  "llm": { "reachable": true, "provider": "deepseek", "model": "deepseek-chat" }
}
```
HTTP 200 即使部分项失败；前端根据布尔判断。

### 8.4 设置
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/settings` | — | `{ llm:{...}, paths:{...} }` |
| PUT | `/api/settings` | 同响应 schema | 同响应 schema |
| POST | `/api/settings/test-llm` | `{ provider, baseUrl, model, apiKey }` | `{ ok, latencyMs?, error? }` |

---

## 9. 错误处理矩阵

| 场景 | 错误码 | UI 表现 | 用户文案（中） | 修复指引 |
|---|---|---|---|---|
| 启动时 OpenCLI 未装 | E_OPENCLI_NOT_INSTALLED | 顶部 banner（红） | 未检测到 OpenCLI 命令 | 提供一行 npm 命令 + 复制按钮 |
| Bridge 扩展未连接 | E_BROWSER_BRIDGE_OFFLINE | banner | Chrome 扩展未连接 | 打开 chrome://extensions 检查 |
| 用户未登录平台 | E_NOT_LOGGED_IN | 任务级 | 请先在 Chrome 登录 {platform} | 按钮"打开 {platform}" |
| 风控 / 滑块 | E_PLATFORM_CAPTCHA | 任务级 | 目标页面有验证，请在 Chrome 手动通过后重试 | "我已通过" 按钮 → 重试 |
| 链接失效 / 私密 | E_INVALID_URL | 任务级 | 链接打不开或没有访问权限 | 让用户换链接 |
| 抽取超时 | E_TIMEOUT | 任务级 | 抽取超时（默认 60s） | 重试 / 提示网络 |
| LLM 限流 | E_LLM_RATE_LIMITED | 任务级 | LLM 限流，稍后重试或切换模型 | 切模型按钮 |
| LLM auth 失败 | E_LLM_AUTH | banner | API Key 无效 | 跳转设置页 |
| LLM 输出非 JSON | E_LLM_PARSE | 任务级 | 生成结果异常 | 重试一次 |
| 网络中断（前端） | — | toast | 连接断开，正在重试… | 自动一次重连 |
| 磁盘写满 | E_DISK_FULL | banner | 磁盘空间不足 | 提示清理 |
| 豆包未登录 | E_DOUBAO_NOT_LOGGED_IN | 任务级 | 请在 Chrome 登录 doubao.com | 打开 doubao.com 登录后重试 |
| 豆包限流/生成失败 | E_DOUBAO_RATE_LIMITED | 任务级 | 豆包生成限流，稍后重试 | 重试 / 跳过配图 |
| 图片单张失败 | — | 列表内占位 | — | 单图重试按钮 |

---

## 10. 性能与质量

### 10.1 SLA

| 指标 | 目标 | 测量方式 |
|---|---|---|
| 输入到首 token（主题） | p50 ≤ 5s | console.time 标记 |
| 输入到首 token（链接） | p50 ≤ 25s | 同上，含抽取 |
| 输入到完成 | p50 ≤ 60s（主题）/ 90s（链接） | 同上 |
| 取消响应 | ≤ 1s | — |
| 首屏 LCP | ≤ 1.5s | Lighthouse |
| 编辑同步预览延迟 | ≤ 100ms | rAF 测量 |

### 10.2 质量门槛

| 维度 | 标准 |
|---|---|
| 单元测试覆盖 | parsers / llm / utils 核心函数 ≥ 70% 行覆盖 |
| 集成测试 | 三条主路径 happy path 必须通过 |
| 类型 | 全工程 strict TypeScript，禁 `any` |
| 安全 | 无 npm audit 高危依赖；OpenCLI 调用参数白名单 |

---

## 11. 开发流程与里程碑

### 11.1 总体节奏（5 个工作日，单人熟手）

```
D1 上午：M0 脚手架
D1 下午：M1 抽取层（topic + xhs）
D2 上午：M1 完成（1688）
D2 下午：M2 生成层
D3 全天：M2 完成 + M3 API
D4 全天：M4 UI（输入 + 进度 + 预览）
D5 上午：M5 UI（编辑 + 历史 + 导出）
D5 下午：M6 联调 + 文档
```

### 11.2 模块依赖图

```
M0 脚手架
 ├─► M1 抽取层 ──┐
 │   (parsers)    │
 │                ▼
 ├─► M2 生成层 ──► M3 API 路由 ──► M4 UI ──► M6 联调
 │   (LLM)                        │
 │                                ▼
 └─► M3.5 数据存储 ─────────────► M5 历史/导出
```

### 11.3 里程碑与任务卡

每张卡片必含 5 项：**任务 / 描述 / 验收 / 估时 / 依赖**。

#### M0：脚手架（4–5h）
| ID | 任务 | 验收 | 估时 | 依赖 |
|---|---|---|---|---|
| T0.1 | `create-next-app` + TS + Tailwind + shadcn/ui | 能 `npm run dev`，访问 / 看到 hello | 1h | — |
| T0.2 | `lib/opencli.ts`：execa 包装 + 错误码映射 | 单测：opencli 不存在时返回 E_OPENCLI_NOT_INSTALLED | 2h | — |
| T0.3 | `lib/llm/client.ts`：OpenAI SDK + env 校验（zod） | 单测：用 mock baseURL 能发起 chat 请求 | 1h | — |
| T0.4 | `lib/storage/db.ts` + 001_init.sql + notes 仓库 | 单测：CRUD round-trip 通过 | 1h | — |

#### M1：抽取层（1 天）
| ID | 任务 | 验收 | 估时 | 依赖 |
|---|---|---|---|---|
| T1.1 | `lib/utils/url.ts`：detectSourceType | 单测覆盖 6 种输入 | 1h | — |
| T1.2 | `parsers/topic.ts` | 单测：返回空 MaterialPack | 0.5h | T1.1 |
| T1.3 | `parsers/xiaohongshu.ts`（含图片落地） | 集成：粘贴真实链接，落地图片 | 3h | T0.2 |
| T1.4 | `parsers/ali1688.ts`（含图片落地） | 同上 | 3h | T0.2 |
| T1.5 | `parsers/{douyin,taobao}.ts` stub | 抛 NotImplementedError | 0.5h | T1.1 |

#### M2：生成层（1.5 天）
| ID | 任务 | 验收 | 估时 | 依赖 |
|---|---|---|---|---|
| T2.1 | `prompts/system.ts` + few-shots（6 条） | 评审：与产品一起读 6 条，至少 5 条有"小红书味" | 3h | — |
| T2.2 | `prompts/compose.ts`：三套 user prompt | 单测：composeMessages 输出正确结构 | 2h | T2.1 |
| T2.3 | `llm/generate.ts`：流式 + JSON 解析 + 重试 | 单测：mock stream，收到完整 GeneratedNote | 3h | T0.3, T2.2 |
| T2.4 | 失败重试 + 限流 backoff | 单测：429 重试 2 次后放弃 | 1h | T2.3 |

#### M3：API 路由（半天）
| ID | 任务 | 验收 | 估时 | 依赖 |
|---|---|---|---|---|
| T3.1 | `/api/generate` SSE 主流程 | E2E：curl 能收到 5 条 SSE 事件 | 3h | M1, M2 |
| T3.2 | 笔记 CRUD + export | 单测：DELETE 后 GET 返 404；export zip 文件树正确 | 2h | T0.4 |
| T3.3 | `/api/healthz`、`/api/settings` | 单测：覆盖三个分项布尔状态 | 1h | T0.2, T0.3 |

#### M4：UI 主线（2 天）
| ID | 任务 | 验收 | 估时 | 依赖 |
|---|---|---|---|---|
| T4.1 | TopBar + 主页布局 + 输入框 + 类型识别 chip | 视觉：三种类型各截图 | 2h | T1.1 |
| T4.2 | SSE Hook + 进度条组件 | 进度文案随事件变化 | 3h | T3.1 |
| T4.3 | 仿小红书预览组件 | 视觉：与小红书 app 截图肉眼相近 | 4h | — |
| T4.4 | 图集网格：拖拽 + 选封面 | 拖拽顺序变化、封面星标变化 | 3h | T4.3 |
| T4.5 | 编辑面板 + 局部重新生成 | 改文字预览同步；段落右键能重写 | 3h | T2.3 |
| T4.6 | 复制 + zip 下载按钮 | 复制内容正确，zip 解压正确 | 1h | T3.2 |

#### M5：辅助页 / 历史 / 设置（半天）
| ID | 任务 | 验收 | 估时 | 依赖 |
|---|---|---|---|---|
| T5.1 | 历史抽屉 | 列表 / 进入编辑 / 删除均可 | 2h | T3.2 |
| T5.2 | 设置页 + 测试连通 | 切换厂商生效；测试连通成功失败两态 | 2h | T3.3 |
| T5.3 | 健康检查 banner / 弹窗 | 启动时弹一次；问题修复后自动消失 | 1h | T3.3 |

#### M6：联调与文档（半天）
| ID | 任务 | 验收 | 估时 | 依赖 |
|---|---|---|---|---|
| T6.1 | 三条路径端到端联调 | 三个真实样例都能跑通 | 2h | 全部 |
| T6.2 | 错误兜底 8 种场景 | 错误矩阵每行手动复现 | 2h | 全部 |
| T6.3 | README + 部署文档 | 新机器 30 分钟内跑通 | 1h | — |

### 11.4 评审节点

| 节点 | 时机 | 内容 |
|---|---|---|
| Review-1 | M2 完成（D2 末） | 生成结果质量评审：跑 6 条样例，主观打分 |
| Review-2 | M4 完成（D4 末） | UI 走查：主路径 + 异常态 |
| Review-3 | M6 完成（D5 末） | 上线前完整回归 |

### 11.5 分支与代码评审
- 主分支：`main`，受保护
- 功能分支：`feature/m{n}-{slug}`，每个里程碑一条
- 提交规范：`type(scope): subject`（type ∈ feat / fix / refactor / docs / test / chore）
- 单 PR 不超过 600 行 diff，超出强制拆

### 11.6 测试节奏
- 写代码时同步写单测（M0 / M1 / M2 关键函数）
- M3 完成后写一个集成测试脚本（curl + 真实 OpenCLI + mock LLM）
- M6 阶段全量手动回归 + 录制 1 个端到端 demo

---

## 12. 测试计划

### 12.1 单元测试范围

| 模块 | 关键函数 | 用例数 |
|---|---|---|
| utils/url | detectSourceType | 8（每种来源 + 边界） |
| opencli | callOpenCli, downloadViaOpenCli | 6（成功 / 超时 / 各错误码） |
| parsers | extract for topic / xhs / 1688 | 9（happy + 失败 + 边界） |
| llm/generate | composeMessages, parseGenerated | 6 |
| storage/notes | CRUD | 5 |

### 12.2 集成测试

| 场景 | 步骤 | 期望 |
|---|---|---|
| Topic 全链路 | curl POST /api/generate {input:"夏日防晒攻略"} | 收到 ≥5 个 SSE 事件，最终 phase=final |
| 健康检查 | curl GET /api/healthz | 三个布尔字段齐全 |
| 笔记 CRUD | POST → GET → PATCH → DELETE | 每步状态正确 |

### 12.3 E2E（手动 / Playwright V2）

| 场景 ID | 步骤 | 验收 |
|---|---|---|
| E2E-01 | 主题写作完整流程 | 见 §4.1 |
| E2E-02 | 小红书改写完整流程 | 见 §4.2 |
| E2E-03 | 1688 种草完整流程 | 见 §4.3 |
| E2E-04 | OpenCLI 缺失场景 | uninstall opencli → 启动 → 见 banner → 装回 → 通过 |
| E2E-05 | LLM 限流场景 | 用临时 invalid key → 错误提示 → 切回 → 通过 |

### 12.4 验收测试用例集（UAT）
所有 §5 中带 "验收 AC-Fx.x" 标记的项必须通过。

---

## 13. 上线与发布

### 13.1 分发方式
- **MVP**：源码 + README，开发者自己 clone + npm run build + npm run start
- **V2**：考虑用 [Tauri](https://tauri.app/) 打包成桌面 app（菜单栏图标 + 自启）

### 13.2 启动文档（README）必须覆盖
1. 系统要求（Node 21+、Chrome、OS 列表）
2. OpenCLI 安装命令
3. Chrome 扩展安装步骤（截图）
4. 项目本身的 install / dev / start
5. `.env` 配置示例（DeepSeek 默认）
6. 自检页截图
7. 排错 FAQ（5 条最常见问题）

### 13.3 升级策略
- 数据库迁移用 SQL 文件版本号（`migrations/00X_*.sql`）
- 启动时比对 `db.user_version`，缺失则顺序执行
- LLM 厂商配置不向后兼容时，启动时一次性 prompt 用户确认

---

## 14. 度量与日志

### 14.1 日志
- pino 输出到 `data/logs/app-YYYY-MM-DD.log`，分级 debug / info / warn / error
- 关键事件：generate.start / extract.* / llm.tokens / done / error

### 14.2 本地度量
不上报。SQLite 中 notes 表 + logs 文件已能支撑用户自查"我这周写了几篇 / 平均耗时多少"。后续可加一个"统计"页面（V2）。

### 14.3 隐私
任何日志不记录用户输入的具体文本（只记长度、来源类型、耗时），除非用户在设置页打开"详细日志"调试模式。

---

## 15. 开放问题与决策记录（ADR）

| # | 问题 | 现状 | 决策 |
|---|---|---|---|
| ADR-1 | 默认 LLM 选哪家 | 推荐 DeepSeek | 待用户最终确认；代码层不锁死 |
| ADR-2 | UI 需不需要"批量处理"输入框 | MVP 不做 | V2 评估，对应 US-12 |
| ADR-3 | 一键发布到小红书 | 不在 MVP | V2 评估；OpenCLI 已有 publish 命令，需考虑账号风控 |
| ADR-4 | 是否做 Tauri 打包 | MVP 不做 | V2.5 评估；MVP 用 npm scripts 起 |
| ADR-5 | 标签是否带 # | 输出层不带 #，复制时自动加 | 不变 |
| ADR-6 | 主题模式没有图怎么办 | 通过 OpenCLI 调用豆包网页版文生图 | MVP 内实现；改写/商品模式可选 |
| ADR-7 | 风控弹窗自动检测 | 通过 OpenCLI 错误码 | 实现时确认 OpenCLI 是否暴露专属错误 |

---

## 16. 附录

### A. UI 文案库

| 场景 | 文案 |
|---|---|
| 输入占位 | 粘贴链接或输入主题… |
| 主题过短 | 主题至少 10 个字 |
| 链接错误 | 链接格式不对 |
| 抽取中 | 正在从{平台}抽取，已下载 {n}/{total} 张图 |
| 生成中 | 正在生成笔记… |
| 完成 | ✓ 生成完成 |
| 复制成功 | 已复制到剪贴板 |
| 历史空 | 还没有草稿，去写第一篇吧 |
| OpenCLI 未装 | 未检测到 OpenCLI，请运行：`npm i -g @jackwener/opencli` |
| Chrome 未登录 | 请先在 Chrome 中登录 {platform}，再回来重试 |
| LLM key 无效 | API Key 无效，请到设置页检查 |

### B. 品类 few-shots 选取（M2 阶段编写）

| 品类 | 选取原则 |
|---|---|
| 美食 | 钩子句式 + 多步骤 |
| 穿搭 | 身材 + 单品 + 搭配场景 |
| 美妆 | 测评 + 踩雷 + 推荐 |
| 数码 | 痛点 + 参数对比 + 真实使用 |
| 家居 | 场景化 + 收纳 + 性价比 |
| 旅行 | 攻略 + 避坑 + 日程 |

### C. OpenCLI 命令清单（参考）

| 用途 | 命令 |
|---|---|
| 小红书笔记详情 | `opencli xiaohongshu note <url> -f json` |
| 小红书图片下载 | `opencli xiaohongshu download <url> --output <dir>` |
| 1688 商品详情 | `opencli 1688 item <url> -f json` |
| 1688 商品资源 | `opencli 1688 assets <url> -f json` |
| 1688 商品下载 | `opencli 1688 download <url> --output <dir>` |
| 健康检查 | `opencli doctor` |
| 列出已注册命令 | `opencli list` |
| 豆包文生图 | `opencli doubao imagine "<prompt>" --output <dir>` |

---

> **下一步**：与产品 / 设计 / 开发各角色过一遍 §5 模块规格 + §11 任务卡，达成共识后冻结 v1.0，进入 M0。
