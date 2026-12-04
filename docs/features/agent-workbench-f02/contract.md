# 接口契约与 Mock 样例 · agent-workbench-f02

依据已确认的 [SPEC](spec.md) `330fba47adbc11837f369c87f36fe846d4cb5a58543a0a2e9d143c18c5db05b6`。文件版本及双方确认记录见[评审包](review-packet.md)和[状态](status.md)。

## 请求及公共语义

| 方法与相对路径 | 请求参数 | 返回值 |
| --- | --- | --- |
| `GET /agent-workbench/statistics` | 应用现有 Bearer Token，无查询参数 | `Statistics` |
| `GET /agent-workbench/events` | 应用现有 Bearer Token，无查询参数 | `TodayEvents` |

路径相对应用配置的 API 地址，开发环境从浏览器发往 `/api/agent-workbench/…`。复用标准响应体 `{ "code": 0, "data": {…}, "error": null, "message": "ok" }`。时间戳用含偏移的 ISO 8601，业务日期使用 `YYYY-MM-DD`。每次读取按当前授权及当前业务日期生成完整结果，返回 `Cache-Control: no-store`。两路各自替换已有结果。

| 情形 | HTTP 及处理 |
| --- | --- |
| 有效账号，正常数据或无授权电站 | 200，`code: 0`。无授权电站返回零计数、空平均、空自动率和空事件列表。 |
| Token 缺失、失效或会话过期 | 401，`code: -1`，`data: null`。沿用应用认证恢复。 |
| 已登录但无工作台读取权限 | 403，`code: -1`，`data: null`。受限资源清除旧数据，按应用现有语义反馈。 |
| 接口暂不可用 | 503，`code: -1`，`data: null`，`message` 可用于定位。网络失败和超时由客户端走同一局部重试路径。 |

## 字段

| 类型和字段 | 形状与约束 |
| --- | --- |
| 两路的 `asOf`、`businessDate`、`timeZone` | 生成本次快照的服务端时间、服务端计算的当日及固定 `Asia/Shanghai`。前端据此更新周期和业务日显示。 |
| `Statistics.totalCount` | 非负整数，七个完成量的和。 |
| `Statistics.autoRatePercent` | 有完成任务时为四舍五入到整数的 0～100，无完成任务时为 `null`。 |
| `Statistics.averageDuration` | 耗时值 `{ "state": "value", "seconds": number }`，秒数为非负有限数，传输保留计算精度。无任务用 `{ "state": "empty", "seconds": null }`。计时异常用 `{ "state": "unavailable", "seconds": null }`。 |
| `Statistics.days` | 七项按日期升序排列。每项含 `date`、`completedCount`、`averageDuration`。当天计时全部有效才有值，零完成日为空，有异常计时为不可核算。 |
| `TodayEvents.items` | 当前业务日内可见的完整列表，每项含稳定处置标识 `id`、`occurredAt`、`type`、`title`、`summary`。类型为 `dispatch` 或 `review`，显示文案为「低效派单」或「低效复核」。按时间倒序，同一时间按 ID 字典序稳定排列。 |

服务端从登录身份取得租户及授权电站集合。每条任务或处置按归属站筛选，缺归属及跨租户均排除。日桶按任务办结时间生成。平台写成功时采用回执落地时刻，单纯落账的处置采用落账时刻。当天成功处置可以先于任务办结出现。用任务 ID 区分一次判断或复核，用处置 ID 识别重放。按任务、完成日和人工分类复算统计、按处置标识定位回执，核账使用样例或生产事实来源。事件接口只返回表中列出的字段。标题按「电站名称 + 低效处置」生成，摘要按实际结果留存。

## 固定样例

统计的解包数据示例。业务日 12 月 3 日，11 月 27 日有一条正常计时任务和一条异常计时任务。12 月 2 日有一条正常任务。三条中一条全程自动。

```json
{
  "asOf": "2026-12-03T12:00:00+08:00",
  "businessDate": "2026-12-03",
  "timeZone": "Asia/Shanghai",
  "totalCount": 3,
  "autoRatePercent": 33,
  "averageDuration": { "state": "unavailable", "seconds": null },
  "days": [
    {
      "date": "2026-11-27",
      "completedCount": 2,
      "averageDuration": { "state": "unavailable", "seconds": null }
    },
    {
      "date": "2026-11-28",
      "completedCount": 0,
      "averageDuration": { "state": "empty", "seconds": null }
    },
    {
      "date": "2026-11-29",
      "completedCount": 0,
      "averageDuration": { "state": "empty", "seconds": null }
    },
    {
      "date": "2026-11-30",
      "completedCount": 0,
      "averageDuration": { "state": "empty", "seconds": null }
    },
    {
      "date": "2026-12-01",
      "completedCount": 0,
      "averageDuration": { "state": "empty", "seconds": null }
    },
    {
      "date": "2026-12-02",
      "completedCount": 1,
      "averageDuration": { "state": "value", "seconds": 5400 }
    },
    {
      "date": "2026-12-03",
      "completedCount": 0,
      "averageDuration": { "state": "empty", "seconds": null }
    }
  ]
}
```

同一账号与时钟下，12 月 3 日发生一条成功处置，所属任务还有待办。

```json
{
  "asOf": "2026-12-03T12:00:00+08:00",
  "businessDate": "2026-12-03",
  "timeZone": "Asia/Shanghai",
  "items": [
    {
      "id": "disposal-01",
      "occurredAt": "2026-12-03T09:35:00+08:00",
      "type": "dispatch",
      "title": "甲站低效处置",
      "summary": "甲站设备 A 已完成派单。"
    }
  ]
}
```

| 回放场景 | 样例输入与结果 |
| --- | --- |
| 办结与计时 · AC-01～03、09、10 | 切换服务端固定时钟、任务状态和回执时间。覆盖窗口前一日、跨午夜、全自动或全人工、未完成和取消、忽略后再判断、复核新轮次、重叠人工等待和计时异常。按照每个 AC 的期望值生成对账记录。 |
| 事件和滚动 · AC-04～06、08、10～11 | 回放部分成功、失败后成功、完成、重放、午夜和网络恢复。保留入库处置标识及模拟回执。测试先延迟初次响应，再分别给出同日空结果、503 与恢复结果。 |
| 权限 · AC-07、11 | 同租户两站、另一租户、无站授权和缺站归属。通过样例当前授权变更模拟撤销和恢复。在服务端读取时断言统计分母和事件都已过滤。 |

本地样例的时钟、授权与回执由 Mock 模块中的固定记录和测试回放提供。浏览器场景可按同版响应拦截两条读取请求，复用上述样例数据执行。服务端授权和统计通过实际 Mock 读取与内部样例对账另行验证。
