# DreamTree · 梦想技能树

把一句目标/梦想，拆成一张可以一步步点亮的游戏技能树。每个技能块都配好学习要点、最小练习、B 站视频和正规学习平台链接。

- **梦幻极简界面**：天空蓝、浅青与晨光白为底，点缀一点暖金和云粉光晕，背景有缓慢向右上方飞行的纸飞机。
- **多步骤 Model Agent 技能拆解**：接入任意 OpenAI 兼容模型（DeepSeek / OpenAI / Gemini / 通义千问 / Moonshot / OpenRouter / 本地 Ollama）后，Agent 会实时分析你输入的任意技能，从**基础入门 → 核心进阶 → 高阶精通**规划完整阶段、拆解技能块与先修依赖，并流式展示思考步骤。
- **内置 Caveman 结论优先插件（默认自动启用）**：融合 GitHub 高星项目 `JuliusBrussee/caveman` 去废话规则与 BLUF 结论前置规范，默认砍掉套话、直奔结论并显著节省 Token，可在右上角「配置 Agent」一键切换 4 个档位（Caveman 结论优先 / Caveman 极限省 Token / 结论优先说人话 / 标准详细）。
- **点击技能块发现学习链接**：点击任意技能块时，Agent 会针对该具体技能推荐学习指南、核心知识点与经连通性校验的直达学习链接（官方文档、系统课程、开源项目等），同时配合按播放量筛选的 B 站视频与正规学习平台搜索链接。
- **网页内一键配置 + 本地兜底**：支持直接在页面右上角「配置 Agent」测试并切换模型；不配置 Key 时也会自动使用本地领域模板兜底，随时可用。
- **点亮进度**：标记已掌握、查看总进度，最近 5 个梦想和进度都存在浏览器本地。

## 快速开始

需要 Node.js 20+（开发时使用 Node 24）和 npm。

```bash
npm install
npm run dev
```

打开终端提示的地址，默认是 <http://127.0.0.1:5173>。不配置任何 Key 也能完整使用。

### 开启 Model Agent 智能拆解与学习链接推荐

支持两种方式（二选一）：

- **方式 A（推荐，网页直接配置）**：启动 `npm run dev` 后，点击右上角「配置 Agent」，选择服务商预设（DeepSeek / OpenAI / Gemini / 通义千问 / Kimi / OpenRouter / 本地 Ollama 或自定义 OpenAI 兼容接口），填入 Key 后点击「测试连接」并保存。
- **方式 B（服务端 `.env.local` 配置）**：打开项目根目录的 `.env.local`，填入 `AI_API_KEY`（或 `DEEPSEEK_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY`）以及 `AI_BASE_URL`、`AI_MODEL`，然后重启 `npm run dev`。

模型调用失败或未配置 Key 时会自动优雅降级为本地模板路径，不会白屏。`.env.local` 已加入 `.gitignore`。

## 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | 空 | 留空时纯本地；填入后开启模块标题个性化 |
| `AI_BASE_URL` | `https://api.deepseek.com` | OpenAI 兼容接口地址 |
| `AI_MODEL` | `deepseek-chat` | 模型名 |
| `PORT` | `5173` | 服务端口 |
| `HOST` | `127.0.0.1` | 监听地址，局域网访问可改为 `0.0.0.0` |

优先级：shell 环境变量 > `.env.local` > `.env`。

## 使用方式

1. 输入目标，例如「成为一名独立游戏开发者」，点击「点亮技能树」。
2. 本地模板先生成结构；如果配置了 AI，再针对目标改写每个模块的标题和说明。
3. 点击任意技能块，查看学习成果、最小练习、按播放量排序的 B 站视频，以及其他正规学习平台链接。
4. 在技能详情底部点击「标记为已掌握」，技能块点亮，顶部进度条更新。
5. 点击顶部「历史」可以重新打开最近 5 个梦想；「新的梦想」回到首页。

首屏的「先看一个示例技能树」会直接加载内置示例。也可以用 `?example=1` 直接打开示例页。

## 本地生成规则

生成器在 `shared/local-trees.js`，按目标中的关键词选择模板：

- 游戏开发：独立游戏、Unity、Godot、游戏策划等
- 编程：前端、后端、AI、通用编程
- 设计：UI/UX、平面设计、插画/板绘
- 语言：日语、英语、韩语、法语、德语、西班牙语
- 健身：减脂、增肌、跑步、体态
- 内容创作：摄影、视频、剪辑、短视频
- 商业：创业、副业、电商、运营
- 通用：没有匹配到领域时，使用「认知地图 → 基础能力 → 核心训练 → 真实产出」四阶段路径

每个模板都会替换成用户的目标标题，并带上对应领域的 B 站搜索关键词。

## 资源与筛选

- **B 站**：服务端搜索使用 `order=click`（播放量），随后按 `play` 降序；播放量 ≥1 万的课程优先，数量不足时自动放宽门槛。
- **其他平台**：`shared/learning-resources.js` 根据技能类别和搜索词生成平台搜索链接，包括高校课程、公开课、官方文档和语言学习平台。
- 平台链接打开的是搜索结果页，具体课程可能免费或收费，由平台决定。

## 常用命令

```bash
npm run dev      # 开发模式（Vite + API，单端口）
npm run build    # 类型检查并构建前端到 dist/
npm start        # 生产模式，托管 dist/ 和 API（需先 build）
npm test         # Node 原生测试：文本、模板、个性化、资源、B 站排序
```

生产启动示例：

```bash
npm run build
npm start
```

如果端口被占用，修改 `.env.local` 中的 `PORT` 后重启。

## 目录结构

```
server/
  index.mjs       HTTP 服务入口：开发时挂 Vite middleware，生产时托管 dist
  app.mjs         Agent 技能拆解（含 SSE 流式步骤）、单技能学习链接发现、连接测试与 B 站接口
  agent.mjs       多步骤 Model Agent：技能分析、基础→进阶拓扑拆解、URL 校验与学习资源发现
  config.mjs      多服务商环境变量与每请求自定义 Agent 配置解析
  normalize.mjs   目标/关键词清洗与长度校验
  personalize.mjs 兼容保留的模板标题改写模块
  bilibili.mjs    B 站搜索（Cookie 预热、按播放量排序、-412 重试）
  cache.mjs       内存 TTL 缓存
shared/
  local-trees.js         本地领域模板与关键词匹配生成器（兜底）
  learning-resources.js 正规学习平台链接与精准搜索链接生成
  example-tree.js       内置示例技能树
src/
  App.tsx         页面状态机、SSE 流式生成、Agent 状态、进度/历史/抽屉编排
  api.ts          前端 API 封装（含 SSE 流与自定义 Agent 请求头）
  storage.ts      localStorage 历史、进度与 Agent 配置
  sample.ts       内置示例数据
  components/     Landing / Loading / AgentSettingsModal / SkillTree / Drawer / VideoList 等
tests/            Node 原生单元测试
```

## 数据与隐私

- 未配置 Key 时，目标只参与本地模板匹配，不发送给任何 AI 服务。
- 配置 Key 后，目标文本和本地技能树蓝图会发送给配置的模型，用来改写模块标题；不会发送浏览器历史或学习进度。
- 历史记录、学习进度只存在当前浏览器的 `localStorage` 中（`dreamtree:history`、`dreamtree:progress:*`）。
- B 站视频通过公开搜索接口获取，不需要用户登录；服务端缓存 30 分钟结果。接口不可用时会降级为 B 站搜索链接。

## 已知限制

- 本地模板覆盖常见目标；非常小众的目标会使用通用四阶段路径，AI 个性化只改写模块文字，不改变本地结构。
- B 站搜索是公开网页接口，可能因风控/改版暂时不可用；播放量为搜索时刻的公开数据。
- 其他平台通过搜索链接跳转，不保证每一条搜索结果都是免费课程。
- 当前为单机部署设计，缓存与个性化结果存在进程内存中。

## 测试

```bash
npm test
```

覆盖：文本清洗与目标校验、各领域本地技能树、AI 个性化合并与失败回退、学习平台链接、B 站结果映射与播放量排序。
