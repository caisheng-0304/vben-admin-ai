# Design Tokens 与全局样式

适用于 Vben 的各前端应用。共享视觉语义来自核心 CSS 和偏好设置。UI 库通过现有适配器消费语义，组件尺寸和交互仍以所在应用为准。[前端规则](frontend.md) · [页面布局](page-patterns.md)

| 类别 | 首选入口 | 使用规则 |
| --- | --- | --- |
| 品牌、功能色 | `bg-primary text-primary-foreground`、`text-success`、`text-warning`、`text-destructive` | 主动作优先使用组件库的 primary 类型。状态配文字，彩色图标或 Tag 只作补充。主色 hover/active 使用已有语义档位或组件默认表现。 |
| 底色、文字、边框 | `bg-background`、`bg-background-deep`、`bg-card text-card-foreground`、`bg-popover`、`text-foreground`、`text-muted-foreground`、`border-border`、`ring-ring` | 页面、卡片和浮层按各自表面语义选色。配套前景和边框在亮暗主题都要可辨。用组件的焦点态或保留可见的键盘焦点。 |
| 排版 | `font-sans`、`text-lg font-semibold`、`text-sm`、`leading-normal` | 已有 Page 标题沿用组件默认。自定义区块以 `text-base font-semibold` 作标题，普通说明可用 `text-sm leading-normal`，辅助信息配 `text-muted-foreground`。表格和字段优先沿用组件字号与行高。 |
| 间距、断点 | Tailwind 的 `gap-2`、`gap-4`、`gap-6` 和 `md:` 等 | 控件组默认用 `gap-2`，页面内区块用 `gap-4`，较大的信息分组用 `gap-6`。Page 已为正文提供 `p-4`。窄屏先正常堆叠，宽屏用断点恢复并列。 |
| 圆角、阴影 | `rounded-lg` 等圆角映射，`shadow-float`，组件默认阴影 | 手写交互面用 `rounded-md`，通用卡片优先用组件或 `.card-box`。浮动区需要额外层次时可用 `shadow-float`。在库组件上保持其主题圆角和阴影。 |
| 遮罩、层级 | `--overlay`、组件的挂载选项及 `zIndex` | 普通内容使用自然堆叠。Vben 外壳的基础层为 200，Drawer 和底层 DialogContent 默认 1000。使用组件的挂载选项及层级关系，嵌套下拉或 tooltip 要实际验证，避免业务页提高全局层级。 |
| 控件、表格尺寸 | 目标库的尺寸选项、Grid 默认和应用适配器 | 同区域控件保持同一档位。手写高度用于有明确约束的内容，例如图表或表格容器。表格密度先用 Vxe 的尺寸选项，避免自行定义行高影响滚动。Ant Design Vue 的紧凑偏好会改变库内部间距。 |

颜色 CSS 变量大多存储 HSL 分量，使用 `hsl(var(--card))` 这类写法。长度变量 `--radius` 已带单位。核心 `html` 通过 `font-sans` 和 `text-[100%]` 设置全局文本，`--font-size-base` 当前虽有声明，不能视为所有控件的字号来源。[亮色变量](../../packages/@core/base/design/src/design-tokens/default.css) · [暗色变量](../../packages/@core/base/design/src/design-tokens/dark.css) · [Tailwind 映射](../../internal/tailwind-config/src/index.ts) · [全局样式](../../packages/@core/base/design/src/css/global.css)

```vue
<template>
  <section
    class="border-border bg-card text-card-foreground rounded-lg border p-4"
  >
    <h2 class="text-base font-semibold">配送信息</h2>
    <p class="text-muted-foreground mt-2 text-sm leading-normal">
      收货后可查看签收记录。
    </p>
  </section>
</template>
```

- `default.css`、`dark.css` 和预设选择器提供静态定义。Preferences 更新 `.dark`、`data-theme`、主色和功能色阶、圆角。验证主题时在浏览器查看根节点及组件的计算样式。[偏好更新](../../packages/@core/preferences/src/update-css-variables.ts)
- Ant Design Vue 通过 `ConfigProvider` 消费映射，`colorInfo` 当前读 `--primary`。Element Plus 通过 `--el-*` 变量，部分 info 映射读取 `--info`。Naive UI 使用 `NConfigProvider` 的通用覆盖，独立消息等由各自 provider 接入。Vxe 样式通过自己的变量接入。涉及库覆盖时优先使用该适配层，并检查各自的亮暗模式与浮层。[主题桥接](../../packages/effects/hooks/src/use-design-tokens.ts) · [Vxe 样式](../../packages/effects/plugins/src/vxe-table/style.css) · [Naive UI 反馈 API](../../apps/web-naive/src/adapter/naive.ts)
- 新的业务 CSS 优先局部作用域和已有类，避免硬编码颜色或覆盖 UI 库内部选择器。图表系列、外部品牌素材等确有固定取值时，写明用途并验证各主题中的可辨性。共享变量确有多处消费时，在现有 CSS 中定义亮暗值，按实际消费补类或桥接，再验证直接使用方。[验证规则](testing.md)
