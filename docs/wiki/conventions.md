# 命名、目录与类型约定

本页记录可从当前实现和配置确认的长期约定。新改动先跟随所改模块相邻代码。

| 对象 | 现有组织及命名 |
| --- | --- |
| 页面和局部组件 | 应用视图位于 `src/views`，`_core` 放认证和兜底等框架基础视图。多文件页面可以用 `index.vue` 作为入口，同目录子组件使用小写连字符文件名。独立页也可直接使用具名 `.vue` 文件。[核心视图说明](../../apps/web-antd/src/views/_core/README.md) · [分析页](../../apps/web-antd/src/views/dashboard/analytics) · [登录页](../../apps/web-antd/src/views/_core/authentication/login.vue) |
| 应用与共享导入 | 目标应用内可用 `#/*` 映射到自己的 `src/*`，近邻文件也使用相对导入。跨包走已声明的包名和公开导出。[应用清单](../../apps/web-antd/package.json) · [应用 tsconfig](../../apps/web-antd/tsconfig.json) · [公共 UI 导出](../../packages/effects/common-ui/package.json) |
| API、Hooks 和 Store | API 函数通常以 `Api` 结尾，模块可就近声明参数和返回类型。组合式函数以 `use` 开头。应用认证状态位于单数 `src/store`，共享 Pinia 包为复数 `@vben/stores`。[认证 API](../../apps/web-antd/src/api/core/auth.ts) · [Hook 导出](../../packages/effects/hooks/src/index.ts) · [应用 Store](../../apps/web-antd/src/store/index.ts) · [共享 Store](../../packages/stores/src/index.ts) |
| 类型与国际化 | 共享类型走 `@vben/types`，仅用于类型的依赖通常用 `import type`。页面路由标题沿用 `$t` 和目标应用的词条，通用词条可查共享包。[类型入口](../../packages/types/src/index.ts) · [路由实例](../../apps/web-antd/src/router/routes/modules/dashboard.ts) · [应用词条](../../apps/web-antd/src/locales/langs) · [共享词条](../../packages/locales/src/langs) |
| 工程风格 | Vite 和 TypeScript 由应用配置接入内部共享配置。根目录 ESLint、Prettier、Stylelint 配置是工程风格的依据，Prettier 当前启用分号、单引号与尾逗号。[Vite](../../apps/web-antd/vite.config.mts) · [共享 tsconfig](../../internal/tsconfig/web-app.json) · [ESLint](../../eslint.config.mjs) · [Prettier](../../.prettierrc.mjs) · [Prettier 细则](../../internal/lint-configs/prettier-config/index.mjs) · [Stylelint](../../stylelint.config.mjs) |

具体技术约定见 [前端与组件](../rules/frontend.md)、[API](../rules/api.md) 和 [路由、权限与状态](../rules/routing-permission.md)。
