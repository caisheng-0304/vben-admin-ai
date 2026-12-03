# 页面布局与交互

业务页沿用目标应用的路由和外壳，用 `Page` 组织页头、描述、主操作和内容。窄屏以正常文档顺序堆叠。只在表格、长内容或确有固定区域时指定滚动归属。页面结构优先复用已有例子。[组件选型](component-usage.md) · [样式](design-tokens.md) · [Page 实现](../../packages/effects/common-ui/src/components/page/page.vue)

| 场景 | 页面结构 | 响应式及操作规则 |
| --- | --- | --- |
| 仪表盘 | 指标概览 → 趋势 → 分析卡片 | 指标按阅读顺序排列，卡片窄屏堆叠。单卡出错在卡片内反馈，其余数据保留。已有分析页的 `md:` 分栏可作参考。[分析页](../../apps/web-antd/src/views/dashboard/analytics/index.vue) |
| 管理列表 | 标题与主要动作 → 筛选 → 表格工具栏、行操作 → 分页 | 全页只突出一个主要动作。筛选默认显式提交，筛选或清空回到第一页，分页保留筛选。窄屏筛选可换行或折叠，表格可在容器内横向滚动。长列表设置明确的滚动容器并检查空态。 [筛选示例](../../playground/src/views/examples/vxe-table/form.vue) |
| 独立表单 | 标题 → 语义分组和字段 → 取消与提交 | 默认单列，字段容易按键盘顺序访问。宽屏可并列相关字段。标签与错误信息保持可见。取消用现有返回逻辑，场景需要保护未保存输入时增加确认。 [表单校验](../../playground/src/views/examples/form/rules.vue) |
| 独立详情 | 返回或面包屑 → 标题及状态 → 字段分组 | 缺失字段显示统一的占位，长文本可换行，项目自身的 403/404 处理独立保留。可深链、复杂或需跨多区阅读的详情适合独立路由。 [路由示例](../../playground/src/views/demos/breadcrumb/lateral-detail.vue) |
| 弹窗及抽屉 | 标题 → 内容 → 确认及取消，或只读关闭 | 短确认用 Modal，需要保留来源上下文且有较多内容用 Drawer。抽屉小屏可占满可用宽度，内容区独立滚动。只读详情不显示提交按钮。核对 Esc、遮罩行为、打开焦点和关闭后能回到触发位置。 [弹窗示例](../../playground/src/views/examples/modal/index.vue) · [抽屉示例](../../playground/src/views/examples/drawer/index.vue) |

## 侧栏主操作

- 侧栏内的全宽主操作使用应用组件库的主按钮，外框占满所在容器的内容宽度。若窄屏将侧栏收进导航抽屉，抽屉中的同一操作沿用相同布局。
- 有图标和文字时，两者同一行、垂直中心对齐，默认用 `gap-2` 分隔。将图标和文字作为一组，在按钮内水平和垂直居中。Ant Design Vue 可保留 `Button` 的 `block` 和 `type="primary"`，用局部样式给自定义图标和文字建立 Flex 布局。[工作台的新建按钮](../../apps/web-antd/src/layouts/workbench-layout.vue)
- 验收时在目标页面分别打开常驻侧栏和窄屏导航抽屉，核对按钮宽度、图标与文字的中心线及整组位置。触发按钮一次，确认操作可用。

## 页面状态

| 状态 | 实现与验收 |
| --- | --- |
| 加载 | 首次请求有可辨的加载状态。局部刷新避免全页跳动。提交中禁用或锁定重复提交入口。 |
| 空态 | 列表区分无数据和筛选无结果，后者提供清空筛选。详情区分字段为空和记录不存在。 |
| 失败 | 保留输入和当前筛选，描述失败发生的位置并提供重试。校验错误对应字段，错误信息不能只靠颜色。 |
| 成功 | 反馈操作结果，保存后按目标流程留在当前页或返回列表。异步详情切换或重开时，清空之前的数据并防止过期响应覆盖当前记录。 |
| 权限 | 沿用应用权限、路由、请求和错误处理。403、404 与请求失败按实际接口语义处理。 [API](api.md) · [权限](routing-permission.md) |

试点代码覆盖列表、独立表单和只读详情抽屉。视觉和交互按亮暗主题以及宽窄视口检验。[列表](../../playground/src/views/examples/design-system/index.vue) · [表单](../../playground/src/views/examples/design-system/form.vue) · [详情抽屉](../../playground/src/views/examples/design-system/detail-drawer.vue) · [验证规则](testing.md)
