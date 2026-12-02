# 前端与组件规则

页面和组件设计遵循 [Design Tokens](design-tokens.md)、[页面布局](page-patterns.md) 和 [组件选型](component-usage.md)。界面或交互变更按 [验证规则](testing.md) 进行浏览器验收。

## 页面与组合式逻辑

- 使用目标应用现有的 Vue 单文件组件和 TypeScript 写法。页面逻辑沿用 `<script setup>`，使用现有 Props、Emits 和 API 类型表达契约。新增区域沿用邻近页面的布局、响应式样式及国际化方式。[页面示例](../../apps/web-antd/src/views/dashboard/analytics/index.vue) · [登录页](../../apps/web-antd/src/views/_core/authentication/login.vue) · [样式指南](../src/guide/essentials/styles.md)
- 页面相关组件先放在页面附近，按实际复用范围决定是否提升。查找 `@vben/hooks` 和 `@vben-core/composables` 中已有的分页、标签页等组合式能力，应用专有逻辑留在目标应用。[Hooks 入口](../../packages/effects/hooks/src/index.ts) · [核心组合式函数](../../packages/@core/composables/src/index.ts)
- 页面数据请求沿用应用 API。处理交互时保留加载、失败、空状态及已有回调行为。是否引入共享状态按 [状态规则](routing-permission.md) 判断。[应用 API](../../apps/web-antd/src/api/index.ts)

## 选择组件

1. 先找目标应用中的相似视图，再查 `@vben/common-ui` 已公开的能力，如 `Page`、`ApiComponent`、表单和弹层。共享 UI 的修改应核对包导出与各消费方。[公共 UI 入口](../../packages/effects/common-ui/src/index.ts) · [组件手册](../src/components/introduction.md)
2. 表单或 Vxe 表格优先沿用目标应用适配器。Ant Design Vue 版从 `#/adapter/form` 使用 `useVbenForm` 和 schema 类型，从 `#/adapter/vxe-table` 使用 `useVbenVxeGrid`。涉及新字段类型先检查组件注册、取值绑定和校验映射。[组件注册](../../apps/web-antd/src/adapter/component/index.ts) · [表单适配](../../apps/web-antd/src/adapter/form.ts) · [表格适配](../../apps/web-antd/src/adapter/vxe-table.ts)
3. 需要 UI 库能力时使用目标应用已选用的库。Ant Design Vue 组件、消息和设计 Token 沿用 Ant Design Vue 版的既有方式。其他应用先核对各自的依赖和适配器配置。[Ant Design Vue 上下文](../../apps/web-antd/src/app.vue) · [Element Plus 适配](../../apps/web-ele/src/adapter) · [Naive UI 适配](../../apps/web-naive/src/adapter)

Playground 中有表单和表格的实际用法。移植示例前确认目标应用已安装对应插件和适配，比如 Vue Query 在 Playground 的启动入口显式安装。[表单示例](../../playground/src/views/examples/form/basic.vue) · [表格示例](../../playground/src/views/examples/vxe-table/remote.vue) · [Playground 启动](../../playground/src/bootstrap.ts)
