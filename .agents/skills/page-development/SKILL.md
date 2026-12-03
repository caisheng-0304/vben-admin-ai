---
name: page-development
description: 在 Vben 中组合仪表盘、列表、独立表单、详情或抽屉。适用于页面结构、操作流程和数据状态开发。
---

从 [AGENTS.md](../../../AGENTS.md) 确定目标应用。按场景读相关 [Ant Design 设计原则原文](../../../docs/rules/design-principles.md)，再核对 [页面布局](../../../docs/rules/page-patterns.md)、[组件规范](../../../docs/rules/component-usage.md) 和 [Design Tokens](../../../docs/rules/design-tokens.md)。

1. 找到目标应用的外壳、路由、同类页面和组件适配器。用相关原则确定页面区域、阅读顺序、主动作和响应式行为，并将关键决定写成可观察的验收结果。
2. 通过应用的 [API](../../../docs/rules/api.md) 接入数据。沿用 [权限与状态规则](../../../docs/rules/routing-permission.md) 并考虑加载、空结果、失败重试和提交反馈。
3. 增量验证目标页面和组件，检查布局、焦点和异常路径。交付时给出实际复用项、路由、检查结果和重要缺口。[验证规则](../../../docs/rules/testing.md)
