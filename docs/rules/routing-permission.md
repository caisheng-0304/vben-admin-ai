# 路由、权限与状态规则

## 路由和访问控制

- 核心路由承载认证等基础视图。普通页面按目标应用现有模块结构放在 `router/routes/modules`，由路由入口的 glob 汇集。维护路由名称、路径、布局和标题的对应关系，并核对重定向、面包屑、菜单和标签页元信息。Ant Design Vue 版的 `staticRoutes` 与 `externalRoutes` 目前为空，注释中的 glob 未启用。[路由入口](../../apps/web-antd/src/router/routes/index.ts) · [模块示例](../../apps/web-antd/src/router/routes/modules/dashboard.ts) · [RouteMeta 定义](../../packages/@core/base/typings/src/vue-router.d.ts)
- 默认 `frontend` 模式依据角色和 `meta.authority` 筛选路由。需保留菜单并展示 403 时，核对 `menuVisibleWithForbidden` 和应用传入的兜底组件。`backend` 模式读取菜单接口，核对组件标识能映射到实际页面或布局。隐藏菜单、路由访问和后端接口鉴权分别核对。[前端路由生成](../../packages/utils/src/helpers/generate-routes-frontend.ts) · [后端路由生成](../../packages/utils/src/helpers/generate-routes-backend.ts) · [应用权限装配](../../apps/web-antd/src/router/access.ts)
- 处理按钮或组件权限时复用 `@vben/access` 的 `AccessControl`、`v-access` 或 `useAccess`。用指令时核对模式分支。当前指令只在挂载时执行，在前端模式且参数为 `role` 时按角色检查，其余分支按权限码检查。前端显示控制由本应用负责，接口授权由后端负责。[指令](../../packages/effects/access/src/directive.ts) · [权限 Hook](../../packages/effects/access/src/use-access.ts) · [权限示例](../../playground/src/views/demos/access/button-control.vue)
- 变更认证链路时核对登录前直达链接、登录后回跳、首次菜单生成、无权限访问和过期处理。只有明确允许匿名访问的路由才使用 `ignoreAccess`。沿用目标应用的登出、Store 重置和跳转流程。[守卫](../../apps/web-antd/src/router/guard.ts) · [认证 Store](../../apps/web-antd/src/store/auth.ts) · [登录过期布局](../../apps/web-antd/src/layouts/basic.vue)

## 选择状态落点

| 状态 | 使用位置 |
| --- | --- |
| 表单输入、弹窗、页面加载与派生值 | 先用组件内的 `ref`、`reactive` 或 `computed`，可复用的组合式逻辑按实际作用域提取。[局部状态示例](../../apps/web-antd/src/layouts/basic.vue) |
| 应用认证流程和导航 | 复用应用 `src/store/auth.ts`，将令牌、角色等核心数据写入对应共享 Store。[应用认证 Store](../../apps/web-antd/src/store/auth.ts) |
| 访问、用户、锁屏和标签页 | 使用 `@vben/stores` 的现有 Store 和动作。应用启动时注册 Pinia，登出走 `resetAllStores()`。新增 Setup Store 如纳入该流程，需要提供可调用的 `$reset()`。[Store 模块](../../packages/stores/src/modules) · [初始化和重置](../../packages/stores/src/setup.ts) |
| 应用设置与用户偏好 | 使用 `@vben/preferences` 和各应用的覆盖配置。[偏好包入口](../../packages/preferences/src/index.ts) · [应用覆盖](../../apps/web-antd/src/preferences.ts) |

持久化要有明确的恢复需求。当前键包含应用命名空间，默认使用 `localStorage`。Access Store 只持久化令牌及权限码，菜单和动态路由重新生成。标签页的 `tabs` 使用 `sessionStorage`。[持久化初始化](../../packages/stores/src/setup.ts) · [Access Store](../../packages/stores/src/modules/access.ts) · [Tabbar Store](../../packages/stores/src/modules/tabbar.ts)
