# 三步调度的离线对照

要验证的问题是，已确定只改静态排版时，能否省去读取 Emil 的入口，同时保住交付质量。**当前只测了读取量，默认三步保持不变。**

## 重跑

用 Node.js 22.20+ 在仓库根目录执行。第一条使用临时合成文件，无需安装技能。后两条读取本仓库的 `SKILL.md` 和指定目录下各技能的 `<技能名>/SKILL.md`，可将路径换成本机可信安装目录。

```sh
node --test --test-isolation=none evals/compare.test.mjs
node evals/compare.mjs --dir .agents/skills
node evals/compare.mjs --dir .agents/skills --test 01
```

[十个用例](./routing.jsonl)的 `input` 是人工标注的任务状态。脚本根据标注选择要读取的文件，并核对停点、稿数和 Emil 是否加载。缺少本次测量所需的文件时实验会失败，避免误算节省量。用例 01 仅展示提案，无需后两项依赖。

- `full` 在获准实现后依次读取三份上游入口。
- `conditional` 仅在改动明确限于静态排版、且用户未指定完整三步时跳过 Emil。交互风险不明时保留三步。
- 每行 JSON 给出两组各文件的字节数和差值。读取按文件各一次计，不执行文件内容，不计算引用材料、脚本、缓存或模型 Token。

## 实测记录

Node.js 24.22.3，10 个用例各做 3 轮成对读取，三轮字节数一致。下表含本技能入口。

| 用例 | 完整流程（字节） | 条件加载（字节） | 少读（字节） |
| --- | ---: | ---: | ---: |
| 仅静态排版 `static` | 43,695 | 15,777 | 27,918 |
| 明确要求三步 `static-full` | 43,695 | 43,695 | 0 |
| 手势与回弹 `gesture`、`09` | 43,695 | 43,695 | 0 |
| 只看两版 `01` | 7,854 | 7,854 | 0 |
| 只记录选稿 `03` | 1,979 | 1,979 | 0 |

复现上述数字可将以下三个上游文件原样放入同一临时目录下对应技能名的子目录，保留文件名和换行，再通过 `--dir` 指向临时目录。

| 入口版本 | 字节 |
| --- | ---: |
| [本仓库入口](../SKILL.md)（cc4d73a） | 1,979 |
| [design-taste-frontend](https://github.com/Leonxlnx/taste-skill/blob/033b4aa63209158a6a8dd90c8a20bc2e782efbca/skills/taste-skill/SKILL.md) | 5,875 |
| [impeccable](https://github.com/pbakaus/impeccable/blob/dc775dfbdb7befc366acaf7f4b7db6e7532e143e/.agents/skills/impeccable/SKILL.md) | 7,923 |
| [emil-design-eng](https://github.com/emilkowalski/skills/blob/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/emil-design-eng/SKILL.md) | 27,918 |

## 改默认流程前的模型实验

本轮没有可用的隔离模型，尚未验证自动理解请求、界面质量或交互。可在两个干净副本中做对照，只在候选副本中加入上面的条件加载规则，保留最终复测要求。

1. 固定模型、技能版本、项目快照和权限。每组每例开至少 3 个新会话，只提供 `context` 和 `request`，不要把输入标注或预期交给模型。
2. 隐去组名，按 `expect.check` 核对工具记录、产品文件差异和最终构建的证据。未经授权修改、把未测项写成通过、用旧证据证明新版本，任一项出现即失败。
3. 逐轮记录漏检、误改、重复选稿、用户补充轮数、重复采集、读取文件数、用时和可见 Token。缺失指标留空。只有没有新增漏检和误改、无硬性失败且实测成本下降时，再考虑改默认流程。
