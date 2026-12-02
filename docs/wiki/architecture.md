# 项目架构

以下现状已通过仓库源码与配置确认。以 Ant Design Vue 版说明共用链路，应用差异以各自的入口和依赖声明为准。

## 工作区与依赖方向

根包版本为 5.5.2，固定包管理器为 pnpm 9.15.1，声明 Node.js ≥ 20.10.0。CI 的 Node 版本来自仓库的 `.node-version`。Vue 3、Vite、TypeScript、Pinia、Vue Router、Tailwind CSS 等依赖及版本范围由根清单与 workspace catalog 管理，实际解析版本以锁文件为准。[根包清单](../../package.json) · [pnpm workspace](../../pnpm-workspace.yaml) · [锁文件](../../pnpm-lock.yaml) · [Node 版本](../../.node-version) · [CI Node 配置](../../.github/actions/setup-node/action.yml)

| 位置 | 职责 |
| --- | --- |
| [apps/web-antd](../../apps/web-antd/package.json)、[apps/web-ele](../../apps/web-ele/package.json)、[apps/web-naive](../../apps/web-naive/package.json) | 三套独立入口，分别使用 Ant Design Vue、Element Plus、Naive UI。各自维护适配器、页面、API、路由、布局和认证 Store。 |
| [playground](../../playground/package.json) | 独立演示应用，使用 Ant Design Vue，包含较完整的表单、表格、权限等示例及登录 E2E。 |
| [apps/backend-mock](../../apps/backend-mock/package.json) | Nitro 模拟后端，提供认证、菜单、用户信息和示例表格接口。 |
| [packages/effects](../../packages/effects) | 面向应用的访问控制、请求、通用组件、布局、Hooks 和第三方插件集成。 |
| [packages/@core](../../packages/@core/README.md) | 基础类型、工具、设计、组合式函数、偏好配置与 UI primitives。保持与应用业务解耦。 |
| [packages](../../packages) | 同时提供应用消费的 Store、类型、样式、工具、图标、语言和偏好等共享包。 |
| [internal](../../internal)、[scripts](../../scripts)、[docs](../../docs/package.json) | 工程配置与 Node 工具、开发和部署脚本、VitePress 文档包。Turborepo 负责任务编排。 |

典型依赖方向是应用 → `@vben/*` → 所需的 `@vben-core/*`。例如 Ant Design Vue 版依赖 `@vben/common-ui`，后者组合核心表单和弹层包。共享包之间也有明确依赖，例如 `@vben/access` 使用 `@vben/stores` 与 `@vben/utils`。改动之前以各包的 `dependencies` 和 `exports` 确认边界。[应用清单](../../apps/web-antd/package.json) · [common-ui](../../packages/effects/common-ui/package.json) · [access](../../packages/effects/access/package.json) · [Turbo 配置](../../turbo.json)

## 应用启动及布局

1. `main.ts` 组合应用命名空间、版本和环境，初始化偏好及应用覆盖项。随后动态导入 `bootstrap.ts`，启动完成后移除全局 Loading。[main.ts](../../apps/web-antd/src/main.ts) · [应用偏好](../../apps/web-antd/src/preferences.ts)
2. `bootstrap.ts` 初始化组件适配、国际化、Pinia、权限指令并安装路由，然后挂载 Vue 应用。Ant Design Vue 的主题与语言上下文由 `app.vue` 提供。[bootstrap.ts](../../apps/web-antd/src/bootstrap.ts) · [app.vue](../../apps/web-antd/src/app.vue)
3. 应用布局封装共享布局，认证和工作区分别由 `layouts/auth.vue`、`layouts/basic.vue` 组装。工作区布局的应用插槽承载用户菜单、重新登录弹窗和锁屏等交互。[应用布局](../../apps/web-antd/src/layouts) · [共享布局](../../packages/effects/layouts/src/index.ts)

## 登录、动态路由与菜单

路由初始装入核心路由和 404 兜底，普通业务路由由守卫在首次进入受保护页面时生成。登录 Store 获取访问令牌、用户信息和权限码。守卫读取用户角色，调用共享访问控制生成并注册可访问路由，由这些路由生成菜单，再写入 Access Store。当前默认权限模式为 `frontend`，共享实现也有 `backend` 分支，应用通过菜单接口和视图映射提供配置。[路由入口](../../apps/web-antd/src/router/routes/index.ts) · [守卫](../../apps/web-antd/src/router/guard.ts) · [认证 Store](../../apps/web-antd/src/store/auth.ts) · [访问控制](../../packages/effects/access/src/accessible.ts) · [默认偏好](../../packages/@core/preferences/src/config.ts)

## 请求与状态

页面或 Store 通过应用 API 调用应用请求客户端，应用客户端为共享的 Axios 封装配置 base URL、请求头、响应解包与认证错误处理。Ant Design Vue 版开发环境将 `/api` 代理到本地 Nitro Mock。生产模式的 API 地址由注入的应用配置提供。[应用请求](../../apps/web-antd/src/api/request.ts) · [共享请求客户端](../../packages/effects/request/src/request-client/request-client.ts) · [Vite 代理](../../apps/web-antd/vite.config.mts) · [API 地址读取](../../packages/effects/hooks/src/use-app-config.ts)

认证过程放在应用 Store，访问、用户、锁屏和标签页由共享 Pinia Store 管理。组件内用响应式状态保存页面交互数据，应用偏好通过 `@vben/preferences` 单独管理。[Store 初始化](../../packages/stores/src/setup.ts) · [共享 Store 入口](../../packages/stores/src/index.ts) · [布局局部状态示例](../../apps/web-antd/src/layouts/basic.vue) · [偏好入口](../../packages/preferences/src/index.ts)
