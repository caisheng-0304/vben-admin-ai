# Vue Vben Admin 5 AI 协作规范

本仓库是 Vue Vben Admin 5 的 pnpm workspace，使用 Turborepo 管理任务，前端使用 Vue 3、TypeScript、Vite、Vue Router、Pinia 和 Tailwind CSS。先确定任务面向 Ant Design Vue、Element Plus、Naive UI 版应用，还是独立的 Playground。涉及共享能力时，再核对实际消费该能力的应用。[架构](docs/wiki/architecture.md) · [代码地图](docs/wiki/code-map.md)

## 开发原则

- 先检查 Git 状态、适用规则和目标模块的源码，保留用户已有的暂存及未提交改动。按需求划定范围，沿用现有目录、依赖和错误处理。无关问题单独记录。
- 页面和应用专有组件优先在目标应用内复用。查找已有的布局、表单、表格适配和 Vben 公共组件后再决定是否新增。跨应用共用时先检查共享包的公开入口和调用方。
- API 经目标应用的 `api/` 和请求客户端收口。封装组合式逻辑前先查已有 Hooks。状态需要跨页面或由共享逻辑管理时使用 Store。
- 路由、菜单和登录沿用目标应用的注册与守卫流程。核对权限模式、角色、权限码及后端契约，保留 401、403 和登录后回跳等相关行为。

## 执行流程

按 **需求分析 → 方案设计 → 代码实现 → 验证交付** 推进。先确定现状、范围和可观察的验收结果。复杂任务按需写 SPEC，并用 `AC-01` 等编号关联任务和验证。简单文案、样式或局部逻辑改动可以直接实现。

显式纳入交付流程的需求使用 `按交付流程分析 <PRD路径>`，在需求目录维护阶段状态。准备技术方案前须确认 SPEC，写业务代码前须核对两轮人工批准、绑定版本和任务依赖。[delivery-loop](.agents/skills/delivery-loop/SKILL.md)

按风险执行最小充分验证，区分通过、失败、未执行和阻塞。交付时说明实际改动、验证结果和重要缺口。架构、公共组件或接口等长期知识变化时更新相应文档。[工作流与文档维护](docs/ai-workflow.md) · [验证规则](docs/rules/testing.md)

## 按任务查阅

- 项目知识见 [文档导航](docs/index.md) 和 [命名、目录和类型约定](docs/wiki/conventions.md)。
- 技术规则按任务阅读。[前端与组件](docs/rules/frontend.md) · [API](docs/rules/api.md) · [路由、权限与状态](docs/rules/routing-permission.md)
- 每次新增或调整页面、组件时，从 [Ant Design 设计原则](docs/rules/design-principles.md) 读取相关官方原文，用于布局与交互决策。实现时遵循 [Design Tokens](docs/rules/design-tokens.md)、[页面布局](docs/rules/page-patterns.md) 和 [组件选型](docs/rules/component-usage.md)，优先用目标应用适配和语义样式，按 [验证规则](docs/rules/testing.md) 检查真实页面。按任务读取 [视觉设计](.agents/skills/frontend-design/SKILL.md)、[组件开发](.agents/skills/component-development/SKILL.md) 或 [页面开发](.agents/skills/page-development/SKILL.md) 技能。若客户端未自动发现技能，直接打开对应文件。
- 新功能和缺陷修复使用仓库内的项目技能。[feature-dev](.agents/skills/feature-dev/SKILL.md) · [bug-fix](.agents/skills/bug-fix/SKILL.md)
- 审查 PRD 时使用共享技能。[prd-review](.agents/skills/prd-review/SKILL.md)
- 审查任务沿用客户端已安装的 `code-review` 技能（如可用），结合本仓库规则检查实际差异及调用链。
