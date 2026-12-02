---
name: frontend-design
description: 为 Vben 页面处理视觉布局、主题、间距、响应式和样式。适用于新页面的视觉方案、界面调整和主题问题。
---

先从 [AGENTS.md](../../../AGENTS.md) 确认目标应用。读 [Design Tokens](../../../docs/rules/design-tokens.md) 和 [页面规则](../../../docs/rules/page-patterns.md)，再看目标应用相近实现。

1. 列出页面区域、动作层级、内容密度和窄屏行为。先使用已有页面容器和语义类。
2. 核对需要的变量在默认、暗色及目标库适配中如何消费。组件尺寸优先沿用目标库的选项。
3. 在目标页面检查受影响的视口、主题和状态。记录所用 Token、观察结果和兼容性限制。[验证规则](../../../docs/rules/testing.md)
