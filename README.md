# UI Design Workflow

**先看两版，选定一版，再改正式代码。**

一个给 Codex 用的界面设计 Skill。用 `$ui-design-workflow` 发起一次任务，依次调用 Taste、Impeccable 和 Emil Design Engineering。你决定设计方向，Codex 负责实现、视觉优化和交互精修。

[安装](#安装) · [看一次完整对话](#看一次完整对话) · [控制修改范围](#控制修改范围) · [查看调度规则](./SKILL.md)

## 三步怎样衔接

| 阶段 | 调用的 Skill | 你会看到什么 |
| --- | --- | --- |
| ① 选稿与实现 | [Taste](https://github.com/Leonxlnx/taste-skill) · `$design-taste-frontend` | 用相同内容给出两版预览，解释取舍并推荐一版。选定且获准后，在原技术栈里实现。 |
| ② 界面优化 | [Impeccable](https://github.com/pbakaus/impeccable) · `$impeccable` | 保留选中的布局和业务行为，按实际画面处理层级、对比度、溢出和异常状态。 |
| ③ 交互精修 | [Emil Design Engineering](https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng) · `$emil-design-eng` | 打磨点击、触控和键盘反馈，检查动作被打断或反向时的表现。完成后说明改了什么、去哪里看、哪些还没验证。 |

> **选稿是默认停点。** 选定前只做临时提案。你也可以指定已有方案，或授权 Codex 代选。第三步完成后直接交付。

## 安装

本仓库提供[调度规则](./SKILL.md)和 [Codex 菜单配置](./agents/openai.yaml)。三个设计技能由各自的上游项目维护，**安装调度技能不会自动安装它们**。

准备好 Git、Node.js 22.20 或更高版本，以及随 Node.js 提供的 npm。在目标项目根目录打开终端，按需执行以下命令。已有同名技能时，先确认是否有本地修改，跳过已安装的那一行。

### 只装调度技能

```sh
npm exec --yes -- skills@latest add Kiasma1/ui-design-workflow --skill ui-design-workflow -a codex -y
```

### 首次使用时补齐三个依赖

```sh
npm exec --yes -- skills@latest add Leonxlnx/taste-skill --skill design-taste-frontend -a codex -y
npm exec --yes -- impeccable@latest install --providers=codex --project --no-hooks -y
npm exec --yes -- skills@latest add emilkowalski/skills --skill emil-design-eng -a codex -y
```

- [Skills CLI](https://github.com/vercel-labs/skills) 将技能放在当前项目的 `.agents/skills/`，并记录 `skills-lock.json`。
- Impeccable 的官方安装器还会写入 `.codex/agents/`。上述命令关闭了自动钩子。若项目尚未记录产品背景，可在 Codex 中运行 `$impeccable init`，按提示建立项目上下文。
- Taste 的网页渲染检查需要 Chrome、Edge 或 Chromium。

**确认安装。** 在该项目中新建 Codex 会话，输入 `$` 搜索上表中的三个技能和 `ui-design-workflow`。四个名称都可选后，就可以试下面的例子。

<details>
<summary>下载较慢，或想手动安装调度技能？</summary>

- **本仓库** · 下载 [ZIP](https://github.com/Kiasma1/ui-design-workflow/archive/refs/heads/main.zip)，将解压后的目录改名为 `ui-design-workflow`，放进项目的 `.agents/skills/`。确认入口是 `.agents/skills/ui-design-workflow/SKILL.md`，保留同级的 `agents/` 目录。
- **Taste** · 可用官方 [v2.6.0 精简包](https://github.com/Leonxlnx/taste-skill/releases/download/v2.6.0/design-taste-frontend-2.6.0.zip)。把包内的 `design-taste-frontend` 文件夹放进项目的 `.agents/skills/`，保留脚本和参考资料。

</details>

## 看一次完整对话

假设你在做一个相册，用户经常单手翻照片，偶尔需要核对拍摄时间和地点。

**第一轮，先看方案。** 把下面这段发给 Codex。

```text
$ui-design-workflow 重新设计相册的照片详情页。
保留左右滑动切图、收藏和查看拍摄信息。用同一张照片和同一组信息给我两版手机预览。
重点比较单手操作和照片可视面积，推荐一版，等我选。
```

下面是一组选稿示例，实际方案取决于你的项目。

| 方向 | 操作方式 | 取舍 |
| --- | --- | --- |
| A · 照片优先 | 照片铺满屏幕，上滑展开信息面板 | 看图时干扰少，查看拍摄信息要多做一次手势。 |
| B · 信息常驻 | 照片下方固定显示时间、地点和收藏按钮 | 连续核对多张照片更快，留给照片的高度更少。 |

**第二轮，选稿并授权实现。**

```text
选 A，可以修改详情页。收藏按钮始终可见，左右切图的手势保持不变。
信息面板拖到一半松手时要自然回弹，回弹途中还能再次抓住。
请按这个方向实现并完成后续精修。
```

这次选择会贯穿后两步。Impeccable 会检查收藏图标在明暗照片上是否都清晰、长地点名是否挤压按钮。Emil 会检查横向切图和纵向拖动是否互相干扰，以及开启“减少动态效果”后能否清楚地看出面板状态。

## 控制修改范围

| 你想做什么 | 可以直接这样说 |
| --- | --- |
| 只比较方向 | `$ui-design-workflow 给我两版首页预览，说明取舍，展示后结束。` |
| 沿用已有选稿 | `$ui-design-workflow 沿用我选定的 B 版，保留导航结构，可以直接实现并精修。` |
| 让 Codex 代选 | `$ui-design-workflow 以单手操作为优先，你来选稿并说明理由，允许修改详情页。` |

只想调整一个按钮的反馈，可以直接用 `$emil-design-eng`。完整流程适合需要先选方向、再把选中的设计做成可用界面的任务。
