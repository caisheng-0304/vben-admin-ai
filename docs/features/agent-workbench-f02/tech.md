# TECH · agent-workbench-f02

开发负责人确认的 [SPEC](spec.md) SHA-256 为 `330fba47adbc11837f369c87f36fe846d4cb5a58543a0a2e9d143c18c5db05b6`。页面行为见 [DESIGN](design.md)，接口见 [契约与样例](contract.md)。

本期前端和 Mock 都在当前 Vben 仓库。前端负责 `apps/web-antd` 的工作台读接口和页面，后端负责人负责审阅契约并安排 `apps/backend-mock` 的样例服务，QA 对照固定样例验收。生产联调的环境与上游负责人在复验时落实。

## 实现与复用

- **入口。** 使用现有 `/agent/workbench` 默认首页。当前三个指标和柱线图读取 `demo-data.ts` 的示例值。把这些指标切到应用域 API，图表组合改为接收七日数据并随请求结果更新。首页仍调用现有待办、搜索和抽屉入口。 [路由](../../../apps/web-antd/src/router/routes/modules/agent-workbench.ts) · [首页](../../../apps/web-antd/src/views/agent-workbench/index.vue) · [现有图表](../../../apps/web-antd/src/views/agent-workbench/demo-chart.vue)
- **请求和状态。** 在 `apps/web-antd/src/api/agent-workbench.ts` 增加类型和读接口，通过现有 `requestClient` 使用认证及响应解包。两个资源分别维护加载、数据和错误状态。对这两个接口的网络及 5xx 失败采用面板内反馈，必要时在应用请求拦截器按接口精确限缩全局提示，保留认证拦截与 401/403 处理。 [请求客户端](../../../apps/web-antd/src/api/request.ts) · [API 规则](../../rules/api.md) · [权限与状态](../../rules/routing-permission.md)
- **更新。** 首页默认视图挂载时发起读取。技术评审候选采用每 30 秒轻量轮询，页面恢复可见时立即刷新，局部失败支持手动重试。每个资源同一时刻最多一个常规轮询请求。视图离开或账号切换时取消请求、清空对应数据，迟到响应按请求代次和账号丢弃。以响应 `asOf` 和业务时区校准日界定时，业务午夜清掉旧事件、重置跟随并刷新两项资源。下次成功响应以完整授权结果替换旧快照，授权撤销后的记录随之清除。验收使用一次成功刷新，30 秒为技术默认值。 [SPEC D-06](spec.md#流程与业务规则)
- **展示。** 统计卡及折线适配 `value`、`empty`、`unavailable` 状态。图表全轴采用分钟，显示值按 D-07 换算。ECharts 折线空点保留 `null` 且不跨点连接，异常日以日期和文本标注。事件面板就近组合 Ant Design Vue `Timeline` 和状态组件。按事件 ID 记录首条可见事件及相对滚动容器偏移，在 DOM 更新后恢复偏移。1199 px 使用默认内容区滚动，768 px 以下沿用外壳主区的现有滚动机制。程序定位与用户离开顶部单独识别，跨日、账号切换清理旧锚点。 [外壳](../../../apps/web-antd/src/layouts/workbench-layout.vue) · [图表组件](../../../apps/web-antd/src/views/agent-workbench/demo-chart.vue)
- **业务数据。** 服务端按当前账号授权先筛选，再分桶汇总和投影事件。主事实是任务办结与处置回执，任务和事件分别按任务 ID、处置 ID 去重。内部样例保留时间、授权和原始标识用于对账。浏览器消费授权后的数据及可显示字段。 [已确认 SPEC](spec.md)

## 接口契约

| 接口及 AC | 请求和成功响应 | 权限及错误响应 | Mock 样例 | 负责角色 |
| --- | --- | --- | --- | --- |
| `GET /agent-workbench/statistics` · AC-01～04、07～11 | 无业务参数。返回当前业务日、七个日桶和三个汇总指标。 | 按登录账号和当前电站授权读取。无站权限为正常空统计。错误使用统一响应。 | 跨日、计时重叠、异常耗时、零样本、权限变更、读取失败。 | 前端负责人和后端／Mock 负责人 |
| `GET /agent-workbench/events` · AC-04～11 | 无业务参数。返回业务日和当前授权的整日事件快照。 | 同一授权来源。无记录返回空数组。认证和服务失败保留错误语义。 | 部分处置、失败回执、重放、午夜、断线恢复。 | 前端负责人和后端／Mock 负责人 |

两个接口以 [contract.md](contract.md) 同一版本评审。精确 SHA-256 及双方确认记录见 [评审包](review-packet.md) 与 [状态](status.md)。开发环境沿用 `/api` 代理。计划在 `apps/backend-mock/api/agent-workbench/` 写这两条路由，业务样例放近邻模块。生产服务依本契约在后续联调，F-03、F-05/08、F-06/09 和平台授权进入生产复验。

## 开发规则与验证入口

从仓库根目录用 `pnpm run dev:antd` 启动应用及 Nitro Mock，登录后打开 `/agent/workbench`。用批准的固定样例核对 AC-01～11。计算及授权取最小覆盖范围的相关测试，浏览器定点核对图表、断线、滚动和 1200/1199 px 的布局。应用接口类型变更运行 `pnpm --filter @vben/web-antd run typecheck`。完成后将样例、对账和浏览器观察写入 `verification.md`。执行细节和所需证据见 [任务清单](tasks.md)。

[协作规则](../../../AGENTS.md) · [功能开发](../../../.agents/skills/feature-dev/SKILL.md) · [页面开发](../../../.agents/skills/page-development/SKILL.md) · [前端规则](../../rules/frontend.md) · [组件选型](../../rules/component-usage.md) · [验证规则](../../rules/testing.md)
