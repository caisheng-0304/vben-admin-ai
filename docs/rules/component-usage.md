# 组件选型与契约

先找目标应用的同类页面，再查公开组件和本地适配器。共用契约写在对应组件的 Props、类型、回调和 Slots 中。页面内复用的业务组合放在页面目录，有多个真实消费者时再评估公共出口。[前端规则](frontend.md) · [公共出口](../../packages/effects/common-ui/src/index.ts) · [页面规则](page-patterns.md)

| 职责 | Props、事件及 Slots | 使用与限制 |
| --- | --- | --- |
| `Page` 组织页头、正文和可选页脚 | `PageProps` 有 `title`、`description`、`autoContentHeight`、`contentClass` 等。可用默认、`title`、`description`、`extra`、`footer` 插槽。按布局提供内容，无业务事件。 | 通过 `extra` 放页头动作。只在确认滚动归属后开启 `autoContentHeight`，避免与固定页脚、其他滚动容器冲突。真实双栏页面可查 `ColPage`。[类型](../../packages/effects/common-ui/src/components/page/types.ts) · [手册](../src/components/layout-ui/page.md) |
| 应用适配的 `useVbenForm` 管理 schema、值和校验 | `VbenFormSchema` 指定 `fieldName`、`component`、`label` 等。`VbenFormProps` 的 `handleSubmit`、`handleReset` 是回调，支持字段名插槽和 `submit-before` 等动作插槽。 | 使用 `#/adapter/form`，先查应用的控件注册和值绑定。Grid 已通过 `formOptions` 组合搜索表单。日期输出遵循接口契约。 [类型](../../packages/@core/ui-kit/form-ui/src/types.ts) · [手册](../src/components/common-ui/vben-form.md) · [试点表单](../../playground/src/views/examples/design-system/form.vue) |
| `useVbenVxeGrid` 处理管理列表 | `VxeGridProps` 含 `gridOptions`、`gridEvents`、`formOptions`，列配置可用 `VxeTableGridOptions<Row>`。常用 `toolbar-actions`、`loading`、`empty` 和列插槽，`gridApi.query()` 保持当前页，`reload()` 回第一页。 | 从 `#/adapter/vxe-table` 使用。明确查询和分页参数，区分正常空态与失败。检查自动高度、固定列和横向滚动，避免直接改表格内部样式。 [类型](../../packages/effects/plugins/src/vxe-table/types.ts) · [手册](../src/components/common-ui/vben-vxe-table.md) · [试点列表](../../playground/src/views/examples/design-system/index.vue) |
| `useVbenDrawer` / `useVbenModal` 处理详情和短确认 | `DrawerProps` / `ModalProps` 定义标题、遮罩、加载等属性。`DrawerApiOptions` / `ModalApiOptions` 提供 `onOpenChange`、`onBeforeClose`、`onCancel`、`onConfirm`。可用标题、正文和页脚插槽，独立内容用 `connectedComponent`，通过 `setData/getData` 传上下文。 | 只读详情用关闭动作。确认时反馈进度，失败可恢复。挂载位置和点击遮罩策略按场景定义。用既有 Hook 组合详情，无需新增通用 DetailDrawer。 [抽屉类型](../../packages/@core/ui-kit/popup-ui/src/drawer/drawer.ts) · [弹窗类型](../../packages/@core/ui-kit/popup-ui/src/modal/modal.ts) · [抽屉手册](../src/components/common-ui/vben-drawer.md) · [弹窗手册](../src/components/common-ui/vben-modal.md) |

日常控件用应用选定的 UI 库。下表列出 Ant Design Vue 4.2.6 试点的常用契约。其他应用通过各自适配器和类型核对 Props、事件和绑定。

| 组件 | 常用契约及限制 |
| --- | --- |
| Button | `type`、`loading`、`disabled`，`click`，默认和 `icon` 插槽。一组动作优先突出一个主要动作。危险动作按影响确认。 |
| Input、Select、DatePicker | 使用组件支持的 `value`、`disabled`、`placeholder`，有清空需求时再开 `allowClear`。库控件通常以 `update:value` 和 `change` 接值。Input 的 `prefix` / `suffix`、Select 的 `option`、DatePicker 的 `dateRender` 按需使用。字段关联标签，远程选项优先查 `ApiSelect`。 |
| Card、Tabs | Card 用 `title`、`extra` 及默认内容，Tabs 用 `activeKey` 配 `change`，标签和内容按实际库契约提供。Card 用于相关信息分组，Tabs 用于并列视图，关键操作可直接操作。 |
| Tag、Tooltip | Tag 用默认内容及状态颜色，可关闭时核对 `close` 事件。Tooltip 通过 `title` 属性或插槽提供补充内容，用 `open` 和 `openChange` 控制时机。业务状态使用文字，必要信息在键盘或触屏可获得。 |

[Ant Design Vue 组件演示](../../apps/web-antd/src/views/demos/antd/index.vue) · [组件注册](../../apps/web-antd/src/adapter/component/index.ts) · [ApiComponent](../src/components/common-ui/vben-api-component.md) · [Ant Design Vue 组件手册](https://www.antdv.com/components/overview/)
