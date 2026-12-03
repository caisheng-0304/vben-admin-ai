# 仓库知识库

本页面向在 Git 仓库内开发的维护者和 AI。现有公开站点继续由 `docs/src` 提供，本页与仓库规则独立维护。[VitePress 首页](src/index.md) · [站点配置](.vitepress/config/shared.mts)

| 想查什么 | 从哪里开始 |
| --- | --- |
| AI 全局约定、工作流、文档职责 | [AGENTS.md](../AGENTS.md) · [AI 开发工作流](ai-workflow.md) |
| 团队成员从 PRD 到交付的操作步骤 | [AI 开发工作流操作指南](ai-workflow-guide.md) |
| 版本、应用启动及模块依赖 | [架构](wiki/architecture.md) |
| 功能、示例、源码与现有测试 | [代码地图](wiki/code-map.md) |
| 路径、命名、类型、工程配置 | [长期约定](wiki/conventions.md) · [原有工程规范指南](src/guide/project/standard.md) |
| 页面、Vben UI、Ant Design Vue 和组件适配 | [前端与组件规则](rules/frontend.md) · [现有组件手册](src/components/introduction.md) |
| Design System 与试点 | [Ant Design 官方原则与项目用法](rules/design-principles.md) · [Design Tokens](rules/design-tokens.md) · [页面布局](rules/page-patterns.md) · [组件选型](rules/component-usage.md) · [建设计划](features/ai-design-system/plan.md) · [验收记录](features/ai-design-system/verification.md) |
| 界面设计、组件和页面技能 | [frontend-design](../.agents/skills/frontend-design/SKILL.md) · [component-development](../.agents/skills/component-development/SKILL.md) · [page-development](../.agents/skills/page-development/SKILL.md) |
| 请求、接口类型、错误处理 | [API 规则](rules/api.md) · [现有后端交互指南](src/guide/essentials/server.md) |
| 路由、菜单、认证、Pinia 和局部状态 | [路由、权限与状态规则](rules/routing-permission.md) · [现有权限指南](src/guide/in-depth/access.md) |
| 单测、E2E、CI 及验证范围 | [测试与验证规则](rules/testing.md) · [现有单测指南](src/guide/project/test.md) |
| 新功能和缺陷修复 | [feature-dev](../.agents/skills/feature-dev/SKILL.md) · [bug-fix](../.agents/skills/bug-fix/SKILL.md) |
| PRD 审查与规格草稿 | [prd-review](../.agents/skills/prd-review/SKILL.md) |
| 把完整 PRD 拆成独立功能需求 | [breakdown-feature-prd 使用教程](guides/breakdown-feature-prd使用教程.md) |
| 从 PRD 到验收与发布交接 | [delivery-loop 技能和模板](../.agents/skills/delivery-loop/SKILL.md) · [实施计划](features/delivery-loop/plan.md) · [公告示例试跑](features/delivery-loop/verification.md) |

新增长期资料或交付记录时，在本页添加对应入口。Vben 版本历史可查阅 [现有更新日志](src/guide/introduction/changelog.md)。

## AI 工具入口

Codex 和 Cursor 使用根目录的 `AGENTS.md`。Claude Code 通过 `@AGENTS.md` 导入共享规则。Copilot 的仓库指令要求先打开共享文件。项目技能以 `.agents/skills/` 中的文件为准，客户端未发现技能时，可按导航手动读取对应文件。[共享规则](../AGENTS.md) · [Claude Code 入口](../CLAUDE.md) · [Copilot 入口](../.github/copilot-instructions.md)

## 待确认与优化建议

- **待确认**。实际使用哪些 AI 客户端版本、各版本是否自动读取共享规则或发现项目技能，需在目标客户端首次使用时核对。外部业务后端的接口契约和部署时的权限配置需以对应环境为准，仓库中的 Mock 只能作为联调参考。[API 规则](rules/api.md) · [权限规则](rules/routing-permission.md)
- **优化建议**。公开规范指南中的 Prettier 配置文件名与实际文件名不同，PR 模板中的测试命令也与根脚本不符。维护原文时可同步更正。[原指南](src/guide/project/standard.md) · [实际配置](../.prettierrc.mjs) · [PR 模板](../.github/pull_request_template.md) · [根脚本](../package.json)
- **优化建议**。当前 CI 声明了单测、Lint 和类型检查。仓库的 GitHub Actions 未找到 Playwright 调用。若后续需要将登录 E2E 纳入 CI，先确认浏览器环境、测试数据和预览服务的准备方式。[CI](../.github/workflows/ci.yml) · [Playwright 配置](../playground/playwright.config.ts)
