---
name: component-development
description: 在 Vben 中选择、复用、增加或调整组件。适用于组件契约、应用适配和共享组件开发。
---

先从 [AGENTS.md](../../../AGENTS.md) 确认目标应用和消费方。按场景读相关 [Ant Design 设计原则原文](../../../docs/rules/design-principles.md)，再核对 [组件规范](../../../docs/rules/component-usage.md) 和 [Design Tokens](../../../docs/rules/design-tokens.md)。

1. 搜索应用内同类组件、公共出口和适配器。明确现有组件可以承担的职责。
2. 新增或调整界面时，用相关原则确定组件内容、操作和状态反馈，在真实调用场景核对。确需新增时，先在消费页面附近实现。定义实际 Props、类型、事件或回调、Slots，以及 loading、disabled、empty 和 error 中相关状态。
3. 公共接口变化时核对下游消费者并同步更新手册。按 [验证规则](../../../docs/rules/testing.md) 验证受影响组件和调用方，说明复用入口或新增组件的依据。
