# breakdown-feature-prd 使用教程

在项目里打开 AI 对话，四步尽量在同一个会话里完成。下面用虚构的「通知中心」举例。复制每段指令前，照段落上方的说明换成你的文件路径和功能编号。

## 第一步　把完整 PRD 发给 AI

把 `docs/requirements/notification-center.md` 换成你自己的完整 PRD 路径。如果手里只有正文，把指令里的路径换成「见下方」，然后把全文粘贴到同一条消息末尾。原型或业务规则在其他文件里时，在末尾附上对应路径。

```text
请读取完整 PRD docs/requirements/notification-center.md，把它拆成可以单独验收的功能。先在对话里给我一张清单，每项写清功能编号、名称、包含的内容和功能之间的依赖。清单发给我确认后，等我指定要写哪一份 Feature PRD。
```

## 第二步　回复你确认了哪些功能

看 AI 给出的清单，核对有没有漏掉功能，以及每项功能包含什么。用清单中的实际编号和名称替换下面的「F-01 邮件订阅」和「F-02 站内通知」。

```text
我确认 F-01 邮件订阅和 F-02 站内通知的范围，可以按当前清单分别写 PRD。等我逐项指定后再写文件。
```

如果某项还要调整，先发具体意见，例如「请把取消订阅并入 F-01 邮件订阅，再发一次功能清单给我确认」。看过新清单再发确认消息。

## 第三步　一次指定一个功能，让 Skill 写一份 PRD

只选第二步已确认的一项。替换下面的完整 PRD 路径、功能编号和名称，以及保存路径。第一步如果是粘贴全文，可以填写「用本对话第一步粘贴的完整 PRD」。每个功能用自己的目录，目录内统一叫 `prd.md`。

```text
请调用 breakdown-feature-prd。如果没有自动识别，请读取并遵循 .agents/skills/breakdown-feature-prd/SKILL.md。
完整 PRD：docs/requirements/notification-center.md
功能范围：用本对话里第二步确认的清单
这次只写：F-01 邮件订阅
保存到：docs/ways-of-work/plan/notification-center/email-subscription/prd.md
请生成这一项的中文 Markdown PRD。缺少关键规则时先问我，写好后把文件路径发给我。
```

写 F-02 时另发一条消息，把「这次只写」改成「F-02 站内通知」，保存路径改成 `docs/ways-of-work/plan/notification-center/in-app-notifications/prd.md`。如果换了会话，把第二步确认的清单贴到「功能范围」后面，并重新提供完整 PRD 的路径或全文。

也可以在发送前从技能菜单选中 `breakdown-feature-prd`。Codex 用 `$breakdown-feature-prd`，Claude Code 用 `/breakdown-feature-prd`，Cursor 在 Agent 对话里输入 `/` 查找。

## 第四步　打开 PRD 审核，通过后让 AI 起草 SPEC

打开第三步生成的文件。对照完整 PRD 和已确认的范围，亲自核对业务规则，以及能不能按文档里的标准验收。

需要修改时，把下面的文件路径和修改意见换成你的实际内容，发完再打开文件看一遍。

```text
请修改 docs/ways-of-work/plan/notification-center/email-subscription/prd.md。补上这条规则和对应的验收标准：取消订阅后，新通知不再通过邮件发送。修改后发给我复审。
```

你亲自确认通过后，再复制下面的指令。替换已通过的 Feature PRD 路径和完整 PRD 路径。第一步如果是粘贴全文，就让 AI 把第一步的正文作为补充资料。每通过一份，就发一次。

```text
我已审核通过这份 Feature PRD。
按交付流程分析 docs/ways-of-work/plan/notification-center/email-subscription/prd.md
把完整 PRD docs/requirements/notification-center.md 作为补充资料。请起草这个功能的 SPEC，发给我评审，到 SPEC 待评审为止。
```

[仓库交付流程](../ai-workflow-guide.md)
