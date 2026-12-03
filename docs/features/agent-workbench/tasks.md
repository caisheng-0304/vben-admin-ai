# TASKS · agent-workbench

- 依据：[spec.md](spec.md) SHA-256 `08431cd030a3184bee1dd8e4be0bec6d9f3ffa315174840144b7570c2e6bbb7f`，[design.md](design.md)，[tech.md](tech.md)。无独立接口文件。
- 执行进度：见 [status.md](status.md)。当前未批准进入开发。

| 任务 | AC | 分工、仓库及目标路径 | 依赖 | 适用技能或规则 | 完成条件与验证方式 |
| --- | --- | --- | --- | --- | --- |
| T-01 路由与首页 | AC-01 | 前端，`apps/web-antd`。删除 `router/routes/modules` 下现有业务模块及对应 `views/dashboard`、`views/demos`。新增工作台路由模块。根路由、守卫和认证 Store 把本应用首页指到 `/agent/workbench`。 | 已确认 SPEC。不依赖新接口。 | [路由规则](../../rules/routing-permission.md) | 登录后进入工作台。`/analytics`、`/workspace`、`/demos/ant-design` 不再是页面入口。登录页、403 和 404 仍在。 |
| T-02 工作台外壳 | AC-01、AC-02、AC-04、AC-07、AC-09 | 前端，`src/layouts/workbench-layout.vue` 及历史列表组件。 | T-01 | [page-development](../../../.agents/skills/page-development/SKILL.md)、[frontend-design](../../../.agents/skills/frontend-design/SKILL.md) | 三档宽度、固定顶栏侧栏、通知与账户互斥、无多标签栏。类型检查通过。 |
| T-03 主体与演示数据 | AC-05、AC-06、AC-08 | 前端，`src/views/agent-workbench/`。含指标、待办、详情和 `demo-data.ts`。占位页只显示标题。 | T-01 | [component-development](../../../.agents/skills/component-development/SKILL.md)、[组件选型](../../rules/component-usage.md) | 四张卡、待办完成、新建任务和单卡失败符合 SPEC。不修改 `packages`。 |
| T-04 搜索接入 | AC-03 | 前端，外壳搜索框与工作台主内容区。 | T-02、T-03 | [page-development](../../../.agents/skills/page-development/SKILL.md) | 回车和放大镜都能提交。无匹配、清空和点击结果符合 AC-03。 |
| T-05 浏览器验收 | AC-01 至 AC-09 | 前端联调，`apps/web-antd` 本地开发服务。 | T-01 至 T-04 | [测试规则](../../rules/testing.md) | 按 AC 记录步骤、视口、主题和实际结果。证据注明使用本地演示数据。失败项回到对应任务。 |
