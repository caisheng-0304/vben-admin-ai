# AI 开发工作流示例：工作台公告查看与导出

本例沿用操作指南的八个步骤，演练需求 ID 为 `workspace-announcements-demo`。PRD 中的导出授权问题来自仓库原例。后续的产品决定、批准、测试和交付均为演练。正式操作时使用实际需求 ID、评审版本和提交 ID。[操作指南](ai-workflow-guide.md) · [示例 PRD](prd-review/examples/workspace-announcements.md)

## 1. 审查需求

准备 PRD 路径和目标应用。

> 按交付流程分析 docs/prd-review/examples/workspace-announcements.md。目标应用是 Ant Design Vue。请给我需求 ID、审查报告和需要产品回答的问题。

报告指出，仅隐藏导出按钮、后端不校验权限会阻断规格确认。请产品决定导出授权和排序规则。

## 2. 确认规格

需求 ID 是目录名 `workspace-announcements-demo`。在 `docs/features/workspace-announcements-demo/review-packet.md` 的「决策与出处」填上产品结论：只有管理员能导出，后端拒绝普通用户的导出请求；置顶公告优先，组内按发布时间从新到旧；CSV 包含标题和发布时间，空数据时只导出表头。填完后把这份文件发给 AI，话里不用再写需求 ID。

> 这份评审包的决策与出处已填好，请按 to-spec 更新 SPEC，列出改动的验收项、剩余待决项和待确认的版本。

开发负责人看过新版 SPEC，确认阻断已解决后，发送 `确认规格 workspace-announcements-demo，我确认的是〈SPEC 版本〉`。

## 3. 批准方案和任务

提供已确认的 SPEC 和已有设计或接口资料。

> 请展示 workspace-announcements-demo 的技术方案和任务清单，把公告页面、后端导出和联调验收分别列出来。请标明各任务的依赖和验收方式。

前后端先确认同一版接口契约。开发负责人核对方案后，发送 `批准进入开发 workspace-announcements-demo，我批准的是〈技术评审包版本〉`。

## 4. 让 AI 写代码

假设任务清单把公告页面编为 `T-01`，指定本轮只做这项任务。

> 按交付流程实现 workspace-announcements-demo。本次只做 T-01，在 Ant Design Vue 工作台实现公告列表和详情。完成后告诉我改了哪些文件、怎么验证。

开发人员查看差异，确认改动在任务范围内。

## 5. 验证功能

相关任务完成后，提供测试环境、公告数据和管理员、普通用户的测试账号。

> 按交付流程实现 workspace-announcements-demo，本轮只验证。检查公告排序、详情、CSV 内容和导出权限，把结果写到 verification.md。单独标明哪些结果来自真实后端。

如果只有 Mock 结果，真实后端的导出权限仍待验证，先停在这一步。

## 6. 评审代码

提供 PR 链接和验证记录。

> 请审查〈PR 链接〉，重点检查普通用户的导出请求是否由后端拒绝，以及导出失败时页面怎么提示。列出发现的问题、文件和行号。

评审人确认要修的问题。修完后回第 5 步复验受影响的功能。

## 7. 验收交付

验收人查看页面、验证记录和完整提交 ID，确认必验项通过后发送指令。

> 验收通过 workspace-announcements-demo。我接受提交〈完整提交 ID〉，请记录验收结果。

## 8. 交接发布

提供待发布提交、该提交的 CI 结果和目标环境。

> 请为 workspace-announcements-demo 准备发布交接。待发布提交是〈完整提交 ID〉，CI 结果见〈链接〉，目标环境是〈环境〉。请核对验收和 CI 是否对应同一提交。

发布负责人核对记录并确认授权后，按团队流程部署。
