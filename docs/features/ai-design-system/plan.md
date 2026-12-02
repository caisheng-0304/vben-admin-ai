# 前端 AI Design System · 第一阶段分析与实施计划

盘点依据为仓库 `main` 的 `fa58724d`，日期为 2026-12-02。本文交付第一阶段，后续路径、规则和验收场景均为实施计划。现状根据源码、锁文件、配置和仓库文档核对。视觉表现基于模板和样式源码分析，运行效果留待试点验收。

**建议先在 Playground 验证一套规范，再扩展到有业务需求的应用。** Playground 已具备 Ant Design Vue 主题、Vben 表单和弹层、Vxe Grid、Mock 和 Playwright。列表、表单和详情抽屉能覆盖常见开发任务。共享层统一视觉语义和交互契约，各应用通过现有适配接入本地 UI 库。参考 Ant Design 的设计价值观、组件分类、基础到语义再到组件的 Token 组织方式，以及反馈规则的表达。具体色值、接口和视觉取舍由 Vben 源码与试点页面决定。[设计价值观](https://ant.design/docs/spec/introduce-cn/) · [主题与 Token](https://ant.design/docs/react/customize-theme-cn/) · [组件总览](https://ant.design/components/overview-cn/)

## 1. 技术栈与工程现状

| 范围 | 已确认的现状 |
| --- | --- |
| 工作区 | Vben 5.5.2，pnpm workspace，固定工具版本 pnpm 9.15.1，Turbo 2.3.3，Node 要求 ≥20.10.0。主要目录为 `apps/`、`playground/`、`packages/`、`internal/`、`scripts/`、`docs/`。 |
| 前端 | Vue 3.5.13、Vue Router 4.5.0、Pinia 2.2.2、TypeScript 5.6.3（根项目）、Vite 6.0.6、Tailwind CSS 3.4.17。各应用有独立路由、启动入口、偏好覆盖和组件适配器。 |
| UI 库 | `web-antd` 和 Playground 使用 Ant Design Vue 4.2.6，`web-ele` 使用 Element Plus 2.9.1，`web-naive` 使用 Naive UI 2.40.4。Vxe Table 4.9.35 / Vxe PC UI 4.3.48 通过共享插件和应用适配接入。 |
| 共享分层 | `packages/@core/base/design` 提供主题变量和全局样式。核心 UI Kit 提供布局、表单、弹层和基础原语。应用优先通过 `@vben/common-ui`、`@vben/layouts`、`@vben/hooks` 公开入口与本地适配器使用。 |
| 文档与示例 | `docs/src/` 是现有 VitePress 站点，含样式指南和组件手册。仓库维护知识放在 `docs/index.md`、`docs/rules/`、`docs/wiki/`，需求规划可放在 `docs/features/`。Playground 有独立的示例路由。 |

版本来自根清单、catalog 和 lockfile。[根清单](../../../package.json) · [workspace](../../../pnpm-workspace.yaml) · [lockfile](../../../pnpm-lock.yaml) · [架构](../../wiki/architecture.md) · [Vben 代码地图](../../wiki/code-map.md)

### 样式与主题链路

各应用 bootstrap 引入 `@vben/styles`，由它加载 `@vben-core/design`。核心入口依次加载默认和暗色 Token、全局 Tailwind 样式、转场与 UI 样式。Ant Design Vue 和 Element Plus 另有各自的样式入口，包含组件覆盖和表单错误兼容样式。[样式入口](../../../packages/styles/src/index.ts) · [核心入口](../../../packages/@core/base/design/src/index.ts) · [Ant Design Vue 覆盖](../../../packages/styles/src/antd/index.css) · [Element Plus 覆盖](../../../packages/styles/src/ele/index.css)

- `default.css` 的 `:root` 和主题选择器提供静态值，`dark.css` 提供 `.dark` 及预设覆盖。Preferences 更新根节点的 `.dark`、`data-theme`、主题色阶和 `--radius`。默认配置的模式为暗色，自动模式结合系统偏好。阅读静态值后还要以主题切换后的计算样式为准。[默认 Token](../../../packages/@core/base/design/src/design-tokens/default.css) · [暗色 Token](../../../packages/@core/base/design/src/design-tokens/dark.css) · [偏好默认值](../../../packages/@core/preferences/src/config.ts) · [运行时更新](../../../packages/@core/preferences/src/update-css-variables.ts)
- Tailwind 把语义颜色映射成 `bg-card`、`text-foreground`、`border-border` 等类，把 `--radius` 映射到圆角类，把 `--font-family` 映射到 `font-sans`。全局层有 reset、`.card-box` 和 `.vben-link`。颜色变量通常存 HSL 分量，在 CSS 中参考现有映射使用 `hsl(var(--card))`。`--radius` 已有长度单位。[Tailwind 映射](../../../internal/tailwind-config/src/index.ts) · [全局样式](../../../packages/@core/base/design/src/css/global.css)
- Ant Design Vue 和 Playground 用 `useAntdDesignTokens()` 向 `ConfigProvider` 提供 Token，叠加亮暗算法及偏好控制的紧凑算法。Element Plus 的桥接写入 `--el-*` 变量。Naive UI 走 `NConfigProvider` 的 `common` 覆盖，独立消息等另走 `createDiscreteApi`。Vxe 样式通过 `--vxe-ui-*` 消费 Vben 语义色。视觉语义能共享，桥接覆盖范围、色值格式和组件默认行为由目标应用决定。[主题桥接 Hooks](../../../packages/effects/hooks/src/use-design-tokens.ts) · [Ant Design Vue](../../../apps/web-antd/src/app.vue) · [Playground](../../../playground/src/app.vue) · [Element Plus](../../../apps/web-ele/src/app.vue) · [Naive UI](../../../apps/web-naive/src/app.vue) · [独立反馈 API](../../../apps/web-naive/src/adapter/naive.ts) · [Vxe 样式](../../../packages/effects/plugins/src/vxe-table/style.css)

### Token 资产与缺口

| 类别 | 可复用的现有实现 | 建设优先级与待核对项 |
| --- | --- | --- |
| 品牌与功能色 | `--primary`、`--success`、`--warning`、`--destructive`、`--info`，以及运行时生成的色阶。 | P0 记录前景配对、hover、active、disabled 和库间映射。例如 Ant Design Vue 目前的 `colorInfo` 读 `--primary`，Element Plus 的部分 info 变量会读取 `--info`，需标为差异。 |
| 文本、表面、边框和焦点 | `--foreground`、`--muted-foreground`、`--background`、`--background-deep`、`--card`、`--popover`、`--border`、`--input`、`--ring`、`--overlay`。 | P0 先约定页面、卡片、浮层及辅助文本的用法，核对主题和交互状态下的可读性。 |
| 字体 | 有 `--font-family` 和 `--font-size-base` 声明，核心 `html` 实际用 `font-sans`、`text-[100%]` 和 `line-height: 1.15`。页面常用 Tailwind 字号、字重类，组件库还有默认排版。 | P0 以实际标题、正文、辅助文字和表格文本整理字号、字重、行高及来源。依据消费方区分已声明和实际应用的变量。 |
| 间距和响应式 | Tailwind 默认间距档位，如 `Page` 正文 `p-4`、标题区域 `px-6 py-4`，分析页使用 `p-5` 和 `md:` 分栏。Preferences 另外用 VueUse 的 `md` 断点处理外壳布局。 | P0 先确定页面、区域、控件组的推荐档位，核对内容断点与外壳切换条件。统一新增页面的默认值，保留有场景依据的差异。 |
| 圆角和阴影 | `--radius` 默认 `0.5rem`，支持运行时覆盖，Tailwind 派生多个档位。现有 `shadow-float`，其他阴影由 Tailwind 或库组件提供。 | P0 明确控件、卡片和弹层分别使用哪一层的默认值。试点若证实跨层复用需求，再补全局 CSS 阴影变量。 |
| 层级与尺寸 | Vben 外壳 `zIndex` 默认 200 并给局部区域加偏移，Vben Drawer 与底层 DialogContent 的默认层级为 1000。弹层可以挂入内容区。按钮、输入和 Vxe Grid 尺寸依赖适配与库默认，Ant Design Vue 还有紧凑算法。 | P0 记录内容、固定区域、抽屉、弹窗与内部下拉的叠放关系和默认尺寸来源，并记录表格行高的实测条件。P1 仅在试点出现重复问题时补共享变量。 |

样式值以代码为准。若语义类、组件尺寸选项或现有库变量已能表达需求，沿用该入口。新增跨组件变量时须同时给出主题定义、消费点、适配影响和验证方法。[Page 实现](../../../packages/effects/common-ui/src/components/page/page.vue) · [分析页](../../../apps/web-antd/src/views/dashboard/analytics/index.vue) · [外壳布局](../../../packages/@core/ui-kit/layout-ui/src/vben-layout.vue) · [偏好断点](../../../packages/@core/preferences/src/preferences.ts) · [抽屉实现](../../../packages/@core/ui-kit/popup-ui/src/drawer/drawer.vue) · [DialogContent 实现](../../../packages/@core/ui-kit/shadcn-ui/src/ui/dialog/DialogContent.vue)

## 2. 组件、页面与交互评估

### 组件选型与规范范围

新增页面先找目标应用的同类实现，再查公共入口和适配器。组件规范以「职责 → 公开类型和 Props → 实际事件或 Hook 回调 → Slots → 状态及限制 → 源码示例」为条目结构。外部库的完整接口沿用所锁定版本的文档和类型，仓库条目只列项目选型和常用接入方式。[前端规则](../../rules/frontend.md) · [公共 UI 出口](../../../packages/effects/common-ui/src/index.ts) · [Vben 组件手册](../../src/components/introduction.md)

| 场景 | 既有能力和公开契约锚点 | 规范化方向 |
| --- | --- | --- |
| 页面容器、左右栏 | `@vben/common-ui` 的 `Page`、`ColPage`。Page 源码的 `PageProps` 包括标题、描述、`autoContentHeight` 等，模板提供 `title`、`description`、`extra`、`footer` 和默认插槽。 | 用 `Page` 承担 PageContainer 的职责，`ColPage` 用于真实的双栏需求。明确内容滚动归属，防止与 Grid 高度、页脚或窄屏布局叠加。无需新增 PageContainer。 [Page 手册](../../src/components/layout-ui/page.md) · [ColPage 示例](../../../playground/src/views/examples/layout/col-page.vue) |
| Button、Input、Select、DatePicker | 应用选用的 UI 库提供基础控件。Ant Design Vue 版表单有注册控件与绑定映射，远程选项可用 `ApiComponent` 及适配器的 `ApiSelect`。Vben Button 也有现有出口及使用场景。 | 明确按钮优先级和危险确认、输入标签及错误反馈、清空与禁用行为。日期值遵守 API 契约。按现有绑定和类型接入，避免重复包装。 [组件注册](../../../apps/web-antd/src/adapter/component/index.ts) · [表单适配](../../../apps/web-antd/src/adapter/form.ts) · [ApiComponent 手册](../../src/components/common-ui/vben-api-component.md) |
| Form / BaseForm / SearchForm | 目标应用的 `#/adapter/form` 提供 `useVbenForm`、`VbenFormSchema`、`VbenFormProps` 等。使用 schema、`handleSubmit` / `handleReset` 和字段插槽。Grid 的 `formOptions` 可承接搜索区。 | 规范独立表单、筛选和提交行为。远程筛选的触发方式明确选择，示例中的 `submitOnChange` 不作为业务默认。无需另做 BaseForm、SearchForm。 [表单手册](../../src/components/common-ui/vben-form.md) · [字段与回调类型](../../../packages/@core/ui-kit/form-ui/src/types.ts) · [搜索表格示例](../../../playground/src/views/examples/vxe-table/form.vue) |
| Table / BaseTable | `#/adapter/vxe-table` 的 `useVbenVxeGrid` 提供 `VxeGridProps`、`VxeTableGridOptions<T>` 等，支持 `toolbar-actions`、`loading`、`empty` 等插槽。 | 管理列表优先用 Grid 的分页、搜索、工具栏和状态扩展，可直接承担 BaseTable 的职责。简单嵌入表格按目标应用惯例选型。 [Grid 类型](../../../packages/effects/plugins/src/vxe-table/types.ts) · [Grid 手册](../../src/components/common-ui/vben-vxe-table.md) · [远程表格示例](../../../playground/src/views/examples/vxe-table/remote.vue) |
| Modal、Drawer / DetailDrawer | `@vben/common-ui` 的 `useVbenModal`、`useVbenDrawer` 已覆盖声明式内容、控制 API 和独立组件。常用契约有 `DrawerProps`、`DrawerApiOptions`、`onOpenChange`、`onBeforeClose`、`setData/getData`、标题及页脚插槽，Modal 有对应类型和 API。 | Modal 用于短时确认，Drawer 用于保留上下文的详情或编辑。只读详情先用本地内容组件组合，配置有效关闭路径，核对遮罩、Esc、打开焦点和关闭后焦点。无需新增通用 DetailDrawer。 [Drawer 手册](../../src/components/common-ui/vben-drawer.md) · [Modal 手册](../../src/components/common-ui/vben-modal.md) · [Drawer 类型](../../../packages/@core/ui-kit/popup-ui/src/drawer/drawer.ts) · [Modal 类型](../../../packages/@core/ui-kit/popup-ui/src/modal/modal.ts) |
| Card、Tabs、Tag、Tooltip 与反馈 | 目标 UI 库覆盖通用控件。公共 UI 有 Dashboard 卡片、图表标签页和整页 `Fallback`。局部提示、消息继续沿用目标应用的反馈 API。 | 首批用组件规范的选型表覆盖。Tag 的状态同时有文字，Tooltip 补充说明，必要信息在键盘或触屏场景也要可获得。按实际复用需求细化条目。 [公共 UI](../../../packages/effects/common-ui/src/ui/index.ts) · [Ant Design Vue 演示](../../../apps/web-antd/src/views/demos/antd/index.vue) |

### 页面结构与缺少的统一口径

| 场景 | 源码中的样式或页面结构 | 阶段三拟明确的规则 |
| --- | --- | --- |
| 仪表盘 | 分析页有指标、图表 Tabs 和一组图表卡片，`md:` 以上分列。工作台用已存在的模块组件。 | 内容区边距、指标和卡片的阅读顺序、窄屏堆叠、整页和卡片数据异常分别反馈。 [分析页](../../../apps/web-antd/src/views/dashboard/analytics/index.vue) · [工作台](../../../apps/web-antd/src/views/dashboard/workspace/index.vue) |
| 列表管理 | Playground 的 `Page` 搭配 Grid 分别演示远程分页、排序和搜索折叠。 | 页面标题与主要动作放页头或表格工具栏的对应层级，筛选在表格上方、分页在表格下方。定义查询与重置后页码、批量动作位置、窄屏筛选折叠、表格内部横向滚动。区分首次加载、无数据、筛选无结果、加载失败和重试。 [搜索示例](../../../playground/src/views/examples/vxe-table/form.vue) · [远程查询](../../../playground/src/views/examples/vxe-table/remote.vue) |
| 表单 | Playground 的表单示例覆盖基础字段、验证和动态 schema，Element Plus 与 Naive UI 有各自的基础表单演示。 | 定义分组、标签、必填、错误定位、提交与取消位置、窄屏单列。校验错误有字段信息，提交中防重复，失败保留可编辑值和重试入口。 [基础表单](../../../playground/src/views/examples/form/basic.vue) · [规则示例](../../../playground/src/views/examples/form/rules.vue) · [Element Plus](../../../apps/web-ele/src/views/demos/form/basic.vue) · [Naive UI](../../../apps/web-naive/src/views/demos/form/basic.vue) |
| 独立详情 | 已有面包屑与路由层级示例，以 Fallback 占位，未见对应的完整业务详情范例。 | 规范返回入口、标题和状态、字段分组、空字段、长文本换行，以及 403、404、加载失败。按真实场景选路由详情或抽屉。 [详情路由演示](../../../playground/src/views/demos/breadcrumb/lateral-detail.vue) |
| 弹窗和抽屉 | 已有基础、内容区挂载、滚动、共享数据及表单联动示例。共享数据演示可作为详情抽屉的接入参考。 | 明确宽度、单一内容滚动区、页脚、遮罩和关闭策略。详情按记录请求，切换或重开避免旧数据闪现，处理加载、无详情、失败重试。编辑时按场景处理未保存内容。 [弹窗示例](../../../playground/src/views/examples/modal/index.vue) · [抽屉示例](../../../playground/src/views/examples/drawer/index.vue) · [共享数据](../../../playground/src/views/examples/drawer/shared-data-demo.vue) |

页面示例优先引用可运行的代码。阶段三可从下面的现有写法引出列表布局规则。哪些页面需要 `auto-content-height`，由实际滚动和固定页头行为决定。[源码示例](../../../playground/src/views/examples/vxe-table/form.vue)

```vue
<template>
  <Page auto-content-height>
    <Grid />
  </Page>
</template>
```

## 3. AI 入口和验证能力现状

| 能力 | 可直接复用 | 缺口与处理方向 |
| --- | --- | --- |
| AI 导航 | 根 `AGENTS.md` 已按任务导航，`CLAUDE.md` 用 `@AGENTS.md` 导入，Copilot 入口指向共享文件。前端规则、测试规则和工作流已经存在。已跟踪的项目技能有 `feature-dev`、`bug-fix`、`prd-review`。 | 增加设计任务的短导航与专门工作步骤。仓库未发现独立 Cursor rules，AGENTS 和项目技能自动发现情况以目标客户端版本验证。 [AGENTS](../../../AGENTS.md) · [Claude](../../../CLAUDE.md) · [Copilot](../../../.github/copilot-instructions.md) · [仓库导航](../../index.md) |
| ESLint、Stylelint、类型 | ESLint 9.17.0、Stylelint 16.12.0、`vue-tsc` 2.1.10。根 `lint` 经 `vsh` 调用 ESLint、Prettier 和 Stylelint，属于仓库级命令。lint-staged 有按文件类型执行的规则，各前端包有 `typecheck`。 | 当前配置覆盖代码和样式规范，组件选型和语义色需补。根 Stylelint glob 中 `less.scss` 是单一分支，阶段五对目标 SCSS 用显式路径，其他配置维护独立处理。 [ESLint](../../../eslint.config.mjs) · [Stylelint](../../../stylelint.config.mjs) · [规则实现](../../../internal/lint-configs/stylelint-config/index.mjs) · [Lint 实现](../../../scripts/vsh/src/lint/index.ts) · [lint-staged](../../../.lintstagedrc.mjs) |
| 单测 | Vitest 2.1.8 + happy-dom。已有主题偏好、Page、Form、Modal、Drawer 相关用例，单测配置排除 E2E。 | 复用直接覆盖改动的用例。真实布局、焦点、层级及计算样式交由浏览器。 [Vitest](../../../vitest.config.ts) · [偏好用例](../../../packages/@core/preferences/__tests__/preferences.test.ts) · [Page 用例](../../../packages/effects/common-ui/src/components/page/__tests__/page.test.ts) · [Form API 用例](../../../packages/@core/ui-kit/form-ui/__tests__/form-api.test.ts) · [Drawer API 用例](../../../packages/@core/ui-kit/popup-ui/src/drawer/__tests__/drawer-api.test.ts) |
| 浏览器、视觉回归和 CI | Playground 有 Playwright 1.49.1，启用 Chromium、5555 端口、失败保留 trace，现有 E2E 验证标题和登录。本地启动 dev，开发配置使用 `/api` 和 Nitro Mock。`CI` 下用 preview，依赖构建产物，生产配置的 API 默认指向远端 Mock，试点需显式固定接口响应。CI 已配置单测、Lint 和类型检查，相关 job 限定上游仓库名。 | 未发现页面截图断言或基线，也未发现 GitHub Actions 调用 Playwright。先跑三场景并产出截图，环境可复现后再评估接入 CI，并核对实际仓库的 job 条件。 [Playwright 配置](../../../playground/playwright.config.ts) · [Playground 生产环境配置](../../../playground/.env.production) · [登录用例](../../../playground/__tests__/e2e/auth-login.spec.ts) · [CI](../../../.github/workflows/ci.yml) · [验证规则](../../rules/testing.md) |

## 4. 目标目录与各文件职责

设计标准放在 `docs/rules/`，作为既有前端规则的细化。组件 API 参考放在现有手册，示例留在应用。阶段验收证据回写到需求目录，后续实际录入时再增加入口链接。以下树中只将本文交付为文件。

```text
AGENTS.md                                        调整，根入口
CLAUDE.md                                        复用，导入共享规则
.github/copilot-instructions.md                  复用，指向根入口
.agents/skills/
  frontend-design/SKILL.md                       新增，视觉和主题任务
  component-development/SKILL.md                  新增，组件选型和公开契约任务
  page-development/SKILL.md                       新增，业务页面组合任务
  feature-dev/SKILL.md                            调整，按需调用相关设计步骤
  bug-fix/SKILL.md                                调整，受影响的 UI 修复按需引用
docs/
  index.md                                       调整，仓库导航
  ai-workflow.md                                 复用，通用开发流程
  rules/
    frontend.md                                  调整，通用前端入口
    design-tokens.md                             新增，Token 与全局样式同页维护
    page-patterns.md                             新增，布局、响应式和状态
    component-usage.md                           新增，组件选型和交互契约
    testing.md                                   调整，设计验收与证据标准
  features/ai-design-system/
    plan.md                                      新增，本期分析、目录和实施计划
    verification.md                              阶段五新增，试点验收与交叉验证记录
  src/components/                                复用，现有 API 手册
```

| 文件或入口 | 内容范围与引用关系 |
| --- | --- |
| `AGENTS.md`、`docs/index.md`、`docs/rules/frontend.md` | 根入口追加任务路由、复用优先、语义样式约束和验收指引。根入口指向前端规则及知识库，前端规则指向具体设计文档，知识库可检索规范和 Skill。 |
| `docs/rules/design-tokens.md` | 定义 Token 语义、使用方、亮暗来源、运行时优先级、库映射、样式覆盖边界和已支持的类。链接实际 CSS、Tailwind 映射和适配 Hook。页面和组件规则引用它。 |
| `docs/rules/page-patterns.md` | 仪表盘、列表、表单、详情、弹层的区域和动作位置、响应式策略及状态表。引用 Token、组件选型、运行示例以及既有 API/权限规则。 |
| `docs/rules/component-usage.md` | 维护组件决策表及高频条目，给出真实 Props、事件或回调、Slots、类型、反例和入口。引用 API 手册与实现。根据复用证据决定是否提升页面组件的作用域。 |
| `docs/rules/testing.md`、`docs/features/ai-design-system/verification.md` | 前者放长期验证命令、浏览器检查表和基线更新规则。后者记录本轮场景、AC、截图、代码差异、客户端版本和验证结果。 |
| `.agents/skills/frontend-design/SKILL.md` | 输入是目标应用、已有界面和视觉问题，输出是复用的 Token、区域布局、主题或响应式验证。读取 Token 规范并按需引用页面规则。 |
| `.agents/skills/component-development/SKILL.md` | 输入是组件需求和消费者，先找公开出口，再确定作用域、类型及状态。输出选型依据或新增组件的契约和验证结果，引用组件规范及 Token。 |
| `.agents/skills/page-development/SKILL.md` | 输入是路由页面或详情抽屉需求，输出页面结构、现有组件和适配器用法、状态及验证结果。引用页面、组件、API 和权限文档。 |
| 已有 Skill 与客户端入口 | `feature-dev` 和 `bug-fix` 在适用时增加引用，保留原有主流程。`prd-review` 继续负责 PRD 审查。各客户端以根规则为唯一共用来源，技能未被自动发现时由根规则引导 AI 按路径读取。客户端专有入口有实际需要时只做指向。 |

| 后续涉及的代码或配置 | 职责与改动条件 |
| --- | --- |
| `packages/@core/base/design/src/design-tokens/{default,dark}.css`、`css/global.css` | CSS 默认值、模式和全局基础样式的事实来源。阶段二先复用。试点确认共享缺口后，在原位置补定义并给出实际消费点。 |
| `internal/tailwind-config/src/index.ts`、`packages/@core/preferences/src/update-css-variables.ts` | 分别负责语义类的映射和运行时覆盖，优先复用。变量新增或调整时明确是否需要类映射和偏好适配。 |
| `packages/effects/hooks/src/use-design-tokens.ts`、`packages/styles/src/{antd,ele}/index.css`、`packages/effects/plugins/src/vxe-table/style.css` | UI 库桥接和兼容样式，保留目前分层。只有证明确有目标应用的映射缺失时就地调整，验证受影响应用。 |
| `packages/effects/common-ui/src/index.ts`、`playground/src/adapter/{form,vxe-table}.ts` | 公共 UI 和目标应用适配的复用入口。阶段三示例按现有公开接口组合。已有的 core UI 类型和实现是契约依据。 |
| `playground/src/views/examples/{vxe-table/form.vue,vxe-table/remote.vue,form/basic.vue,form/rules.vue,drawer/index.vue}` | 复用现有页面作为参考。列表以搜索示例为主，远程页验证查询差异。表单结合现有基础页和规则页。若仍缺业务式只读详情示例，在 `drawer/detail-demo.vue` 新增最小示例，复用抽屉演示入口和可控模拟数据。 |
| `eslint.config.mjs`、`stylelint.config.mjs`、`playground/playwright.config.ts` | 延用现有检查入口，阶段五仅按试点范围增加有明确收益的规则或环境配置。新建 `playground/__tests__/e2e/design-system.spec.ts` 管三个场景，使用 Playwright 的截图比对存试点基线及失败产物。现有 CI 在本地方案稳定后评估接入。 |

## 5. 分阶段交付与验收

### 阶段一 · 盘点与规划

- **目标与任务**　确认工程和设计资产，标记复用、缺口、目标落点和风险。唯一交付文件为本文 `docs/features/ai-design-system/plan.md`。
- **验收 AC-01**　能从本文定位依赖版本、主题运行链路、组件契约、页面示例和验证配置。每期方案包含任务、交付物、依赖及可观察的验收结果。检查新增文件和 Markdown 链接。无需依赖后续阶段。

### 阶段二 · 设计变量与全局样式

- **目标与任务**　从现有 CSS 和适配建立可用的最小视觉规则。为颜色、文字、间距、圆角、阴影、层级和尺寸标记来源（CSS 变量、Tailwind 档位、组件选项或库默认）、使用范围和实际例子。核对默认、亮暗、自定义主色与圆角、紧凑模式的差异。
- **文件与交付**　新增 `docs/rules/design-tokens.md` 并从 `frontend.md` 引用。复用现有 CSS、Tailwind、Preferences 和桥接文件。若试验确认需要新增变量，交付同一套主题定义、映射和消费证据。
- **验收 AC-02**　在 Playground 浏览器通过 DevTools 将页面背景、主按钮、正文和边框、错误与焦点、圆角、弹层遮罩的计算样式追到来源。验证亮暗和一次自定义主色或圆角变更，记录紧凑模式影响和三套库已知差异。新增规则以现有视觉为默认基线。依赖 AC-01。

### 阶段三 · 页面与组件规范

- **目标与任务**　按第 2 节为常用页面定义区域、标准动作位置、断点和状态，完成高频组件的契约与复用示例。先验证 `Page`、`useVbenVxeGrid`、`useVbenForm` 和 `useVbenDrawer` 的真实组合。
- **文件与交付**　新增 `docs/rules/page-patterns.md`、`docs/rules/component-usage.md`，引用现有手册、类型和演示。优先复用两个已有页面，仅在现有组合无法覆盖试点状态时补最小 Playground 示例。
- **验收 AC-03**　每个纳入详规的高频条目可定位实际类型、Props、事件或回调、Slots、状态和示例。列表、表单、只读详情抽屉能在目标应用打开，按第 6 节通过关键交互和宽窄布局的定点浏览，并记录复用理由。依赖 AC-02 的用法和语义。

### 阶段四 · AI 入口与 Skills

- **目标与任务**　按任务建立文档读取路径，三种 Skill 分别覆盖视觉、组件、页面开发，接入现有工作流。将组件复用、语义样式和验收条款放在对应规范，AGENTS 保持简短。
- **文件与交付**　更新根 `AGENTS.md`、`docs/index.md`、`docs/rules/frontend.md`，新增三份 `.agents/skills/*/SKILL.md` 并按第 4 节接入已有 Skill。复用 `CLAUDE.md` 和 Copilot 入口。
- **验收 AC-04**　从干净会话给出普通页面或组件需求，能沿根入口定位目标应用、规则、Skill 和示例，并说明组件与样式的选择。记录目标客户端是否自动读到根规则、是否按链接读到 Skill，按需补薄入口。依赖 AC-02、AC-03。

### 阶段五 · 自动化、视觉验收与迭代

- **目标与任务**　为三个场景建立可重现的功能断言、人工视觉清单和截图基线。按文件执行检查，先记录误报，再逐步收紧可机械检查的规则。
- **文件与交付**　复用根 ESLint、Stylelint、Vitest 和 Playground Playwright 配置。新增试点 E2E、截图基线及 `verification.md`，更新 `docs/rules/testing.md`。环境稳定并验证实际 CI 触发条件后，评估在工作流中加独立的试点作业。
- **验收 AC-05**　三场景按第 6 节用真实浏览器验证，截图在相同环境复跑时可比。相关检查通过，失败有可读取的截图和 trace。可自动判断的规则至少验证一条正例与一条违规例。各客户端使用相同任务和评分条件，记录通过、失败或阻塞。依赖 AC-03、AC-04。

## 6. 最终试点与验证方法

同一套规则分别验证列表、独立表单、详情抽屉。先用现有 Playground 路由做参考。为了覆盖异常状态或完成只读详情，可在阶段三补最小示例和可重复的数据状态。模块继续通过现有 API、路由守卫和权限机制接入。[示例路由](../../../playground/src/router/routes/modules/examples.ts) · [列表 API](../../../playground/src/api/examples/table.ts) · [Mock 实现](../../../apps/backend-mock/api/table/list.ts) · [权限规则](../../rules/routing-permission.md)

| 场景 | 试点入口 | 功能与视觉通过条件 |
| --- | --- | --- |
| 列表管理 | `/examples/vxe-table/form`，用 `remote` 示例核对远程分页。 | 搜索和重置触发预期查询，页码与筛选一致，工具栏动作易找。覆盖加载、空结果、失败与恢复。窄屏可操作，横向滚动限制在表格区域。 |
| 独立表单 | `/examples/form/basic` 或 `/examples/form/rules`。 | 必填和错误有可见的字段关联，键盘可达，提交中防重复，失败保留输入，成功有反馈。窄屏字段按阅读顺序排列，操作可见可用。 |
| 详情抽屉 | `/examples/drawer`，先参考共享数据示例，以实际只读详情验收。 | 打开对应记录，切换或重开时不显示前一条记录，加载、无详情和失败可区分，可关闭或重试。窄屏内容可滚动，抽屉标题和关闭操作可达。验证焦点与遮罩，以及与下拉等浮层的叠放。 |

**代码检查。** 目标文件用 `pnpm exec eslint <相关文件>` 和 `pnpm exec stylelint <含样式的相关文件>` 按风险选用。类型验收用 `pnpm --filter @vben/playground run typecheck`。共享组件改动先查真实消费者，再选择相关测试及受影响应用。自动规则优先试用 ESLint 的受限导入约束试点页面从 `@vben/common-ui` 直接导入 `useVbenForm`，促使它复用目标应用的 `#/adapter/form`，允许适配器自身和合适的原生控件。可按试点目录评估 Stylelint 对 CSS 色值的限制，先报告并评估误报，保留图表数据色及库桥接等有依据的例外。Tailwind 模板硬编码颜色、业务组件语义复用和布局是否合理，先按评审清单核对，避免把简单字符串扫描当完整证明。[验证规则](../../rules/testing.md) · [Playground 命令](../../../playground/package.json)

**浏览器与基线。** 用 `pnpm run dev:play` 在 Chromium 定点核对，自动化命令拟用 `pnpm --filter @vben/playground run test:e2e __tests__/e2e/design-system.spec.ts`。首轮建议选 Chromium、1440×900 和 390×844，覆盖亮暗模式，人工补键盘和异常状态。每个场景先为最有代表性的稳定状态保存一张基线，其余场景优先用功能断言。锁定 Chromium 版本、操作系统与字体、语言、时区、视口、主题偏好、时间、数据和动画，等待明确的加载完成条件后再截图。使用 Playwright 的 `toHaveScreenshot`，固定基线生成与 CI 的环境。提交基线变更时给出原因及前后差异。Mock 可用性需单独确认，列表和详情用固定响应覆盖空数据及失败恢复。已有登录用例可作初始化参考，按目标路由实际访问验证。[Playwright 配置](../../../playground/playwright.config.ts) · [Playground 生产环境配置](../../../playground/.env.production) · [登录用例](../../../playground/__tests__/e2e/auth-login.spec.ts)

**AI 交叉验证。** Codex、Claude Code、Cursor 各使用干净会话和独立工作区，基于同一提交处理相同的三个任务。只提供目标应用、功能需求与测试数据约束，避免附加设计提示词或手工指定 Skill。记录客户端版本、根入口发现方式、读取文件和最终差异，逐一评估规范读取、语义 Token 使用、公开组件与适配器复用、页面布局、状态与交互、类型与代码检查、浏览器行为与视觉验收这七项。某客户端无法自动读取时如实标记该项并验证薄入口，手工打开规范的结果可记录作诊断。阶段五正式结果写入 `verification.md`。

## 7. 约束、风险与维护

| 约束或风险 | 处理方式 |
| --- | --- |
| 主题级联和不同库的默认值 | 同时核对静态和计算样式。重点关注自定义主题、Ant Design Vue 紧凑算法、Naive UI 自动模式及独立反馈 API、Element Plus 的变量映射。发现差异则附当前应用和触发条件。 |
| 全局样式、层级和滚动的影响范围 | 修改共享 Token、reset、层级或响应式阈值前先列实际消费方，验证亮暗、窄屏及弹层内部浮层。局部问题优先在可控范围使用现有配置。 |
| 示例、Mock 与生产行为差异 | Playground 用于复用和验证设计模式。迁移到目标应用时按该应用的依赖、组件注册、API 返回、权限和路由契约核对。固定数据只用于试点或 E2E。 |
| 自动检查误报及截图漂移 | 只对可靠可判定规则启用拦截。记录规则范围和例外理由。基线按固定环境维护，变化须看实际差异。有环境阻塞时单独记录。 |
| 规范多份副本和客户端发现差异 | 仓库文档与源码分别负责规范和事实。AGENTS、客户端入口与 Skill 用链接导航。组件 API 手册、代码和规范的变更在同一改动中一起核对。 |
| 范围膨胀 | 阶段一仅新增本文。后续先交付高频规则，复用现有工程能力，维持业务逻辑、项目分层和依赖。新增共享封装前以多个真实使用场景和明确的维护收益为依据。 |

采用按需更新的方式。发现新问题时在代码评审注明应用、场景和证据，先定位应调整的变量、适配、使用规则或示例。规范变更沿用相关 AC 记录结果，涉及行为和 Token 的变更同步更新示例与必要的截图基线。[文档维护规则](../../ai-workflow.md)
