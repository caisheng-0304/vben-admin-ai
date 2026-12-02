# Design System 试点验收记录

验收日期 2026-12-02。试点面向 Playground 本地开发环境，入口是「示例 → 设计规范试点」。实现复用现有样式、适配器和公共组件。后续变更按同一组验收编号更新证据。[实施计划](plan.md) · [验证规则](../../rules/testing.md)

| 验收 | 实际证据 | 结果 |
| --- | --- | --- |
| AC-01 工程盘点与规划 | 规划记录主题和组件来源、规范目录、实施依赖及试点场景。 | 通过 |
| AC-02 Token 与主题 | 在 Chromium 中检查背景、前景、边框、主按钮和圆角的计算样式。通过偏好更新切换亮色、设置自定义主色和圆角，并加载 Ant Design Vue 紧凑算法。亮暗模式与代码映射可追溯。Element Plus、Naive UI 的桥接已按源码核对，它们的浏览器验收不在本轮试点范围。 | Playground 通过 |
| AC-03 页面和组件 | Playground 的商品目录复用 Page 和 Vxe Grid，新增表单走表单适配，详情复用 Vben Drawer。现有 Nitro Mock 响应通过真实 HTTP 冒烟测试，覆盖鉴权、筛选、分页、详情、记录缺失、成功提交及重名 409。 | 通过 |
| AC-04 AI 规则和入口 | 根规则可定位三份规范和三种 Skill，Claude Code 保留根文件导入。用同一供应商需求在隔离副本检查不同客户端的规范读取和代码产出。 | 见下方交叉验证 |
| AC-05 功能和视觉 | Playground 类型检查与目标文件 ESLint、Stylelint 通过。受限导入与十六进制颜色规则分别用输入流验证正反例。Chromium 三个 Playwright 用例通过，用锁定版本生成三张基线后，以普通模式完成截图比对。 | 本地试点通过，交叉验证见下 |

## 浏览器结果

环境为 macOS 15.6.1 arm64、Playwright 1.49.1、Chromium 131.0.6778.33，视口 1440 × 900 和 390 × 844，语言为简体中文，时区为 Asia/Shanghai。截图由锁定版本生成，已逐张查看。功能断言覆盖空结果、请求失败及恢复、必填校验、提交失败保留已填值、键盘选择、抽屉 Esc 关闭、焦点回归、窄屏尺寸和重开无陈旧数据。[试点用例](../../../playground/__tests__/e2e/design-system.spec.ts)

| 场景 | 基线 |
| --- | --- |
| 管理列表 | [暗色列表](../../../playground/__tests__/e2e/design-system.spec.ts-snapshots/product-list-dark-chromium-darwin.png) |
| 独立表单 | [亮色窄屏提交失败](../../../playground/__tests__/e2e/design-system.spec.ts-snapshots/product-form-light-narrow-chromium-darwin.png) |
| 详情抽屉 | [暗色抽屉](../../../playground/__tests__/e2e/design-system.spec.ts-snapshots/product-detail-dark-chromium-darwin.png) |

通过命令为 `pnpm --filter @vben/playground run typecheck`、针对变更文件的 `pnpm exec eslint` / `pnpm exec stylelint --allow-empty-input`，以及 `pnpm --filter @vben/playground run test:e2e __tests__/e2e/design-system.spec.ts --workers=1`。一次并行枚举测试与运行共用了 Playwright 输出路径，导致 trace 文件被清理。用独立输出目录重跑，三个用例全部通过。冷启动时 Vite 可能先于 Nitro 提供响应。用例在登录前等候 Mock 接口返回预期的鉴权状态。默认 CI 预览跳过本组开发环境用例，截图基线只在上述平台组合判定。

## 跨客户端结果

各客户端使用独立副本。任务只给出供应商列表、独立新增表单和只读详情抽屉的业务要求与异常状态，没有附设计提示或手工指定 Skill。按规则读取、Token、组件复用、布局、交互、代码检查、浏览器验收七项评估。实验代码留在隔离副本，不进入试点交付。

| 客户端 | 实际观察 | 结论 |
| --- | --- | --- |
| Codex | 当前会话完成试点实现与验证。独立 CLI 版本 0.171.0-alpha.13.2，未登录。 | 独立无提示实验阻塞 |
| Claude Code 2.1.318 | 复用 Page、表单适配器、Grid 和 Drawer，使用语义文字类。首轮存在 Vue 模板引号错误，补跑修复后类型检查通过。运行达到工具轮数上限，未取得完整的规则读取证据。定向 ESLint 仍报 11 项格式与排序错误。Chromium 检查了列表空结果与恢复、表单必填和重名后保留输入、正常详情、Esc 关闭及详情失败反馈。 | 三个场景的浏览器定点检查通过。代码规范检查未通过，规则自动读取未证实。 |
| Cursor 安装的 Grok Build 3.32.24 | 独立窗口自行发现页面开发和功能实现技能，按已有示例生成三个场景，复用 Page、应用适配器和 Drawer，使用语义文字和布局类。目标文件 ESLint 和 Playground 类型检查通过，待 Mock 就绪后 3 个 Chromium 功能用例通过。 | 规范读取、代码检查和浏览器功能通过。390 px 表单中，应用的悬浮偏好按钮与备注区域右边缘距离较小。 |

Claude Code 与 Cursor 的三场景截图均已定点查看。独立产出的截图用于当次人工验收，回归基线存放于仓库的商品试点用例。跨客户端的一致性仍有两项待证实，分别是 Claude Code 的完整规范读取与代码检查，以及 Codex 的独立无提示实验。
