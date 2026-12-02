# 测试与验证规则

## 现有测试与 CI

- 单测使用 Vitest、Vue 插件和 `happy-dom`，排除 `**/e2e/**`。现有用例通常为同级 `*.test.ts` 或放在 `__tests__` 目录。优先运行覆盖改动的测试文件。[Vitest 配置](../../vitest.config.ts) · [工作区入口](../../vitest.workspace.ts) · [现有单测指南](../src/guide/project/test.md)
- E2E 使用 Playground 内的 Playwright 配置，启用 Chromium，现有用例验证页面标题和成功登录。该配置使用 5555 端口，正常本地模式启动开发服务，`CI` 模式启动预览服务并依赖可用的构建产物。运行前确认浏览器及 Mock 或所用环境可用。[Playwright 配置](../../playground/playwright.config.ts) · [登录用例](../../playground/__tests__/e2e/auth-login.spec.ts) · [Playground 环境](../../playground/.env.development)
- GitHub Actions 的主 CI 对上游仓库运行单测、Lint 和类型检查，另有构建工作流。已检查的工作流未找到 Playwright 调用，本地 E2E 的存在不代表 CI 已执行。[CI](../../.github/workflows/ci.yml) · [构建工作流](../../.github/workflows/build.yml)

## 可用命令

从仓库根目录执行。替换示例中的应用和测试路径前，先确认目标包或文件存在。

| 命令 | 作用范围及依据 |
| --- | --- |
| `pnpm run dev:antd`、`pnpm run dev:ele`、`pnpm run dev:naive`、`pnpm run dev:play` | 启动指定应用，适合页面定点验证。[根脚本](../../package.json) |
| `pnpm run test:unit packages/stores/src/modules/access.test.ts` | 在根单测脚本后附 Vitest 文件过滤参数。省略路径时运行根配置发现的单测。[根脚本](../../package.json) · [示例用例](../../packages/stores/src/modules/access.test.ts) |
| `pnpm --filter @vben/web-antd run typecheck` | 调用指定应用的 `vue-tsc` 脚本。[应用脚本](../../apps/web-antd/package.json) |
| `pnpm --filter @vben/playground run test:e2e __tests__/e2e/auth-login.spec.ts` | 通过 Playground 的 Playwright 脚本运行登录文件。根 `pnpm run test:e2e` 则交由 Turbo 调度。[Playground 脚本](../../playground/package.json) · [根脚本](../../package.json) · [Turbo](../../turbo.json) |
| `pnpm run check:type`、`pnpm run lint` | 分别调度工作区类型检查和根目录的 ESLint、Prettier、Stylelint。根 `pnpm run check` 还会串行执行循环依赖、依赖声明与拼写检查。[根脚本](../../package.json) · [Lint 实现](../../scripts/vsh/src/lint/index.ts) |
| `pnpm run build:antd` 或 `pnpm run build` | 分别按应用过滤构建和工作区构建。应用过滤仍可能经 Turbo 运行上游依赖的构建任务。[根脚本](../../package.json) · [Turbo](../../turbo.json) |

## 按风险验证

| 改动 | 最小充分验证 |
| --- | --- |
| 文档、注释 | 检查内容、事实、链接和差异。 |
| 样式和页面布局 | 定点检查目标页面及受影响的布局状态。 |
| 局部逻辑 | 运行直接覆盖的现有测试。涉及类型契约时补相关应用类型检查。 |
| 跨模块改动 | 核对共享依赖和各受影响的调用链，执行相关模块的测试或检查。 |
| 权限、核心业务、公共组件等高风险改动 | 按实际风险安排类型检查、Lint、构建和关键 E2E，确认覆盖变化的边界及使用方。 |

记录命令或人工步骤、范围和结果。明确区分通过、失败、未执行、阻塞。已通过且对应代码未变化的检查无需重复。依赖、浏览器或环境缺失时如实说明验证缺口。
