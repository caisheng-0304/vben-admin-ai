# API 与请求规则

## 接口模块

- 在目标应用的 `src/api` 按现有领域组织请求，当前基础接口位于 `api/core`。沿用模块导出，按接口契约就近声明参数与响应类型。通用且已存在的类型走 `@vben/types`，例如用户信息与菜单路由类型。[API 入口](../../apps/web-antd/src/api/index.ts) · [认证接口类型](../../apps/web-antd/src/api/core/auth.ts) · [用户](../../apps/web-antd/src/api/core/user.ts) · [菜单](../../apps/web-antd/src/api/core/menu.ts)
- GET 查询通过请求配置的 `params` 传入，POST 请求体通过第二个参数传入，请求配置是第三个参数。分页字段按接口类型与响应约定核对。Mock 的分页示例使用 `page`、`pageSize` 及 `items`、`total`。[共享客户端签名](../../packages/effects/request/src/request-client/request-client.ts) · [分页调用](../../playground/src/api/examples/table.ts) · [Mock 路由](../../apps/backend-mock/api/table/list.ts) · [Mock 响应工具](../../apps/backend-mock/utils/response.ts)

## 客户端与错误

- 普通业务调用走应用 `requestClient`。Ant Design Vue 版由它注入 Bearer Token 和 `Accept-Language`。HTTP 状态满足 `200 <= status < 400` 且响应中的 `code === 0` 时，调用方拿到解包后的 `data`。按这一形状声明泛型，避免重复解包。[应用拦截器](../../apps/web-antd/src/api/request.ts)
- 刷新和退出登录的现有实现使用 `baseRequestClient`。它没有安装应用客户端的解包及认证拦截器。新增接口若需要此类例外，先确认响应、Cookie 与认证约定。[应用双客户端](../../apps/web-antd/src/api/request.ts) · [现有认证 API](../../apps/web-antd/src/api/core/auth.ts)
- 优先复用应用的 401 处理和公共错误提示。Ant Design Vue 版的提示优先使用响应中的 `error` 或 `message`。页面只处理自己负责的上下文，例如恢复表单提交状态。保留失败传播，避免同一错误多次提示。默认偏好关闭自动刷新令牌，实际行为以目标应用偏好和运行环境为准。[预置拦截器](../../packages/effects/request/src/request-client/preset-interceptors.ts) · [默认偏好](../../packages/@core/preferences/src/config.ts)

## 环境和契约

API 地址经 `useAppConfig` 读取。Ant Design Vue 版开发环境以 `/api` 连接 Nitro Mock，生产分支读取注入的应用配置。使用 Mock 验证请求字段和页面行为时，把外部业务后端的响应、鉴权、跨域和 Cookie 契约标为**待确认**，直到有对应环境或接口文档提供证据。[开发环境](../../apps/web-antd/.env.development) · [Vite 代理](../../apps/web-antd/vite.config.mts) · [配置读取](../../packages/effects/hooks/src/use-app-config.ts)
