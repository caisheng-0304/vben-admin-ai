# TECH · agent-workbench

- 依据：[spec.md](spec.md) SHA-256 `08431cd030a3184bee1dd8e4be0bec6d9f3ffa315174840144b7570c2e6bbb7f`，[design.md](design.md)
- 目标应用和仓库：当前仓库的 `apps/web-antd`。不改 `packages`，不改其他应用。演示数据由前端模块提供，无后端负责人。

## 实现与复用

现有业务路由由 `src/router/routes/modules` 的 `dashboard.ts`、`demos.ts`、`vben.ts` 经 `import.meta.glob` 汇入，权限模式默认是 `frontend`。登录后的首页来自用户 `homePath`，否则用共享常量 `/analytics`。共享 mock 用户的 `homePath` 分别是 `/workspace` 和 `/analytics`。[路由汇入](../../../apps/web-antd/src/router/routes/index.ts) · [守卫](../../../apps/web-antd/src/router/guard.ts) · [共享首页常量](../../../packages/constants/src/core.ts) · [共享 mock 用户](../../../apps/backend-mock/utils/mock-data.ts)

落地方式：

- 删除上述三个业务路由模块，以及只被它们使用的 `views/dashboard` 和 `views/demos`。保留 `views/_core`、认证布局、守卫、401/403 和 404。
- 新增 `routes/modules/agent-workbench.ts`。父级使用新的工作台外壳，子路由为 `/agent/workbench`、`/agent/employees`、`/agent/skills`、`/agent/library`。菜单标题依次是工作台、数字员工、技能库、资料库。
- 不修改 `packages/constants` 的 `DEFAULT_HOME_PATH`。在 `web-antd` 的根路由、守卫和认证 Store 内，把本应用首页定为 `/agent/workbench`。用户 `homePath` 若是 `/analytics` 或 `/workspace`，同样改去新首页。共享 mock 用户数据保持不动。
- 新外壳放在 `apps/web-antd/src/layouts/workbench-layout.vue`，并在 `layouts/index.ts` 导出。它不使用共享 `BasicLayout`，因此不出现多标签栏。退出、登录失效弹层、锁屏和水印从现有 `basic.vue` 的调用方式复制到新外壳。偏好组件从 `@vben/layouts` 的现有出口挂上，只服务主题验收。
- 历史列表做成外壳内的本地组件，桌面侧栏和窄屏左侧抽屉共用。待办、搜索结果和详情内容放在 `views/agent-workbench/`。指标先在页面内循环渲染。
- 演示数据放在 `views/agent-workbench/demo-data.ts`。搜索、新建、完成处理只改这份内存数据，刷新页面后恢复初始值。
- 图表使用已注册的柱状图和折线图。自动率使用 Ant Design Vue `Progress` 的 `dashboard`。不修改 ECharts 注册表。

风险：删除 `vben.ts` 后，本应用不再有项目外链和内嵌页菜单。其他应用仍使用自己的路由和共享 mock，不受影响。全局偏好里的多标签栏开关对本外壳无效。

## 接口契约

无新的 HTTP 接口。任务、指标、通知和菜单都不走 `requestClient`。下表是本阶段的演示数据契约，版本与本文件一致。前后端契约确认不适用。

| 接口 / AC | 请求和成功响应 | 权限及错误响应 | Mock 样例 | 负责人 |
| --- | --- | --- | --- | --- |
| 本地演示数据，AC-03 至 AC-08 | 页面读取模块导出的初始数据。搜索传入字符串。新建传入 `{ name: string, description?: string }`。完成处理传入待办 `id`。 | 沿用现有登录守卫。名称为空时不写入数据。平均耗时卡可置为失败。 | 任务：`整理周报` 为今天，`昨日巡检` 为昨天，`技能同步` 为三天前，`归档资料` 为十天前。搜索 `周报` 命中一条，`不存在` 无命中。员工 3 人、2 人在岗。近 7 日任务数为 `[2,1,0,3,2,1,4]`，总数 13。自动率 76。平均耗时汇总 18 分钟，折线与 7 日等长。待办两条。通知一条未读。 | 前端 |

## 开发规则与验证入口

遵循 [AGENTS.md](../../../AGENTS.md)、[页面开发](../../../.agents/skills/page-development/SKILL.md)、[视觉](../../../.agents/skills/frontend-design/SKILL.md)、[组件](../../../.agents/skills/component-development/SKILL.md)、[前端规则](../../rules/frontend.md)、[Token](../../rules/design-tokens.md)、[页面布局](../../rules/page-patterns.md)、[组件选型](../../rules/component-usage.md)、[路由与权限](../../rules/routing-permission.md)。本需求不新增 API，[API 规则](../../rules/api.md) 只用于确认没有把演示数据写成请求。

启动：`pnpm run dev:antd`。类型：`pnpm --filter @vben/web-antd run typecheck`。改动文件再跑对应的 ESLint。AC-01 至 AC-09 在该应用里做浏览器定点，视口至少覆盖 1440、1199、767。证据写进 `verification.md`，并标明数据来自本地演示模块。
