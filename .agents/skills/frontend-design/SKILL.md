---
name: frontend-design
description: 为 Vben 页面处理视觉布局、主题、间距、响应式和样式。适用于新页面的视觉方案、界面调整和主题问题。
---

先从 [AGENTS.md](../../../AGENTS.md) 确认目标应用。按场景读相关 [Ant Design 设计原则原文](../../../docs/rules/design-principles.md)，再核对 [Design Tokens](../../../docs/rules/design-tokens.md)、[页面规则](../../../docs/rules/page-patterns.md) 和目标应用的相近实现。

1. 明确用户在本页要完成的主要任务，依据读到的原则确定页面区域、动作层级、内容密度和窄屏行为。优先使用已有页面容器和语义类。
2. 核对需要的变量在默认、暗色及目标库适配中如何消费。组件尺寸优先沿用目标库的选项。
3. 把影响使用的视觉决定写成验收项，注明依据的原文、视口或状态、查看位置和预期结果。
4. 在目标页面按验收项检查受影响的视口、主题和状态。记录所用 Token、观察结果和兼容性限制。[验证规则](../../../docs/rules/testing.md)
