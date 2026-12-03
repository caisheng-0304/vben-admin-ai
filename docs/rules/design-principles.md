# Ant Design 设计原则在 Vben 中的应用

以下是 Ant Design 官网「设计模式 → 原则」的全部十篇中文原文，以及「设计价值观」。本地 Markdown 来自官网各页「编辑此页」指向的官方仓库，固定在同一提交，保留原文与示例链接。图片和视频仍由官网引用的地址提供。[官网设计模式](https://ant.design/docs/spec/overview-cn/) · [上游版本](https://github.com/ant-design/ant-design/tree/9e10bf06dac836f338a5dc04d2f4845e0e5d8e7c/docs/spec) · [MIT 许可](../references/ant-design/LICENSE)

| 官方文档 | 官网 |
| --- | --- |
| [设计价值观](../references/ant-design/values.zh-CN.md) | [官网](https://ant.design/docs/spec/values-cn/) |
| [亲密性](../references/ant-design/proximity.zh-CN.md) | [官网](https://ant.design/docs/spec/proximity-cn/) |
| [对齐](../references/ant-design/alignment.zh-CN.md) | [官网](https://ant.design/docs/spec/alignment-cn/) |
| [对比](../references/ant-design/contrast.zh-CN.md) | [官网](https://ant.design/docs/spec/contrast-cn/) |
| [重复](../references/ant-design/repetition.zh-CN.md) | [官网](https://ant.design/docs/spec/repetition-cn/) |
| [直截了当](../references/ant-design/direct.zh-CN.md) | [官网](https://ant.design/docs/spec/direct-cn/) |
| [足不出户](../references/ant-design/stay.zh-CN.md) | [官网](https://ant.design/docs/spec/stay-cn/) |
| [简化交互](../references/ant-design/lightweight.zh-CN.md) | [官网](https://ant.design/docs/spec/lightweight-cn/) |
| [提供邀请](../references/ant-design/invitation.zh-CN.md) | [官网](https://ant.design/docs/spec/invitation-cn/) |
| [巧用过渡](../references/ant-design/transition.zh-CN.md) | [官网](https://ant.design/docs/spec/transition-cn/) |
| [即时反应](../references/ant-design/reaction.zh-CN.md) | [官网](https://ant.design/docs/spec/reaction-cn/) |

## 开发时怎么用

1. 每次新增或调整页面、组件时，先阅读与本次变化相关的原文。处理布局、间距和视觉层级时，从亲密性、对齐、对比和重复中选读。处理操作入口、就地编辑、引导、过渡或反馈时，按场景查阅对应的交互原则。
2. 用原文支撑具体决定，再用目标应用的组件、语义 Token 和页面模式实现。比如工作台的侧栏按钮参考《对齐》和《重复》，对应的项目实现约定是让图文整组居中，并在窄屏导航抽屉保留同样的呈现。[组件选型](component-usage.md) · [Design Tokens](design-tokens.md) · [页面布局](page-patterns.md#侧栏主操作)
3. 把影响使用的决定写成可观察的结果，在受影响的视口、主题和状态下核对。走交付流程时，在 DESIGN 的对应场景记录原文链接、设计决定和验收结果预期。如需因业务或目标 UI 库做调整，在同处注明原因。小改动可直接在任务中说明。[验证规则](testing.md)
