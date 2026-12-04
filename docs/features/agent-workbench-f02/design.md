# DESIGN · agent-workbench-f02

已确认的 [SPEC](spec.md) 版本为 `330fba47adbc11837f369c87f36fe846d4cb5a58543a0a2e9d143c18c5db05b6`。在 Ant Design Vue 版的工作台默认首页 `/agent/workbench` 展示近 7 日统计和当日成功处置。页面位置和排序沿用现有外壳及页面结构说明。 [页面入口](../../../apps/web-antd/src/views/agent-workbench/index.vue) · [页面结构说明](../../prd-review/工作台统计与当日事件流/智能体工作台页面结构说明.md)

| 场景与 AC | 布局和交互 | 可观察的验收结果 | 现有实现与设计依据 |
| --- | --- | --- | --- |
| 指标区 · AC-01～03、07～08、10 | 在原指标区呈现近 7 日完成量、自动率、平均耗时。卡片写明统计日期范围和单位。保留完成量柱图、自动率仪表盘和日均耗时折线。图表沿日期对齐，可悬停或点按数据点取值。 | 有效值、0 和「—」可辨。零完成日的耗时折线断开。计时异常日也断开，在图表旁按日期标注「不可核算」，完成量柱仍显示当天完成数。图表用统一度量绘制，数据点和汇总按 SPEC 显示单位。刷新失败在统计区反馈并可重试。 | `Card`、`Progress`、现有柱线图组合。[图表](../../../apps/web-antd/src/views/agent-workbench/demo-chart.vue) · [对齐](../../references/ant-design/alignment.zh-CN.md) · [即时反应](../../references/ant-design/reaction.zh-CN.md) |
| 当日事件 · AC-04～05、07～09、11 | 面板标题用「AI 事件流」和「今日」。每条将类型、日期时分、标题和摘要组成一个阅读单元。事件只读，回执关联用于对账。 | 同站授权账号看到相同的事件内容。最新事件位于顶部，退回、挂起显示实际结果。切换到新业务日后只显示新一天的事件。 | `Timeline`、`Tag`，现有主题和语义文字样式。[亲密性](../../references/ant-design/proximity.zh-CN.md) · [对齐](../../references/ant-design/alignment.zh-CN.md) |
| 跟随和读取状态 · AC-05～06、08、10 | 初始跟随。手动离开事件顶部后暂停，面板内提供「回到最新」。加载、当日无记录、读取失败分别提供反馈。失败重试放在事件面板内。 | 暂停时新增事件及断线恢复保留当前首条和偏移。单纯滚回顶部仍暂停，点击「回到最新」才恢复。跟随时恢复到最新，跨日重置跟随。正常读取时显示「实时运行中」，断线和失败时隐藏。跟随和重试可通过键盘操作。 | `Button`、`Spin`、`Empty`、`Alert`。[简化交互](../../references/ant-design/lightweight.zh-CN.md) · [即时反应](../../references/ant-design/reaction.zh-CN.md) |
| 响应式 · AC-06 | 1200 px 起，事件面板放在指标与待办所在列的右侧，列表独立滚动，面板标题和恢复入口留在滚动区外。1200 px 以下按指标、待办、事件、底部说明的顺序排列，事件使用主内容的滚动容器。 | 在 1200 px 和 1199 px 对照面板位置和滚动归属。在现有移动断点以下检查主滚动可到达全部内容、摘要换行和事件阅读位置。切到任务搜索时使用现有搜索结果视图，清空后回到默认首页。 | [工作台外壳](../../../apps/web-antd/src/layouts/workbench-layout.vue) · [页面布局](../../rules/page-patterns.md) · [亲密性](../../references/ant-design/proximity.zh-CN.md) |

区域间距沿用 `gap-4`，同条信息用较小间距。卡片、边框和辅助文字使用现有语义样式，状态文字保留可见。使用主题 Provider 已提供的 Token。定点检查亮色和暗色各一处，并在窄屏检查普通文字、图表标记和键盘焦点。 [应用主题](../../../apps/web-antd/src/app.vue) · [Design Tokens](../../rules/design-tokens.md) · [组件选型](../../rules/component-usage.md)
