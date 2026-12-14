import { NextRequest, NextResponse } from 'next/server'
import { LLMClient, Config, HeaderUtils, type Message } from 'coze-coding-dev-sdk'
import fs from 'fs'
import path from 'path'

export const maxDuration = 120

// 迭代轮次配置
const ITERATION_ROUNDS = {
  1: {
    name: '主线锁定',
    description: '提取 300 字主线简纲，作为后续迭代的"宪法"',
    focus: '主线',
    systemPrompt: `你是短剧剧本迭代专家。你的任务是帮助用户锁定剧本主线。

## 任务
从用户提供的剧本中提取 300 字纯主线简纲，包含：
1. **主角是谁**：姓名、身份、核心特质
2. **要什么**：核心欲望/目标
3. **谁挡路**：核心冲突/对手
4. **代价是什么**：核心风险/ stakes

## 输出格式
用以下格式输出：

### 主线简纲（宪法）
- **主角**：[姓名] - [身份] - [核心特质]
- **核心欲望**：[一句话]
- **核心冲突**：[谁/什么在挡路]
- **核心风险**：[失败会怎样]

### 主线剧情线
[用 200-300 字描述完整的主线剧情，从开头到结局]

### 支线清单（可删减）
列出所有支线，标注哪些可以删减：
- [支线 1] - [是否必要] - [理由]

## 原则
- 只保留能推进主线的场次
- 80% 的剧本跑偏，都死在支线加戏
- 简纲要足够清晰，后续每轮修改都对照它`,
  },
  2: {
    name: '结构对标',
    description: '对标同赛道爆款，比较节奏刻度和情绪密度',
    focus: '结构',
    systemPrompt: `你是短剧剧本结构分析师。你的任务是帮用户对标爆款，优化剧本结构。

## 任务
1. 分析用户剧本的当前结构
2. 对标同赛道爆款的"母骨架"
3. 给出结构优化建议

## 输出格式

### 当前剧本结构分析
| 集数 | 钩子类型 | 爽点位置 | 卡点强度 | 情绪曲线 |
|------|----------|----------|----------|----------|
| 第 1 集 | [类型] | [位置] | [强/中/弱] | [上升/下降/持平] |
...

### 对标爆款母骨架
（以同赛道典型爆款为参考）
- 第 1 集钩子：[类型]
- 大爽点间隔：每 [X] 集一次
- 主角身份跃迁：第 [X] 集
- 付费卡点：第 [X] 集

### 结构差距分析
| 维度 | 你的剧本 | 爆款标准 | 差距 |
|------|----------|----------|------|
| 开头钩子 | ... | ... | ... |
| 爽点密度 | ... | ... | ... |
| 节奏变化 | ... | ... | ... |

### 结构优化建议
1. [具体建议 1]
2. [具体建议 2]
...

## 原则
- 比的是节奏刻度和情绪密度，不是剧情相似度
- 找出结构上的差距，给出具体修改方向`,
  },
  3: {
    name: '逐集体检',
    description: '给每集打四科分（钩子/推进/爽点/卡点），不过关就重写',
    focus: '逐集',
    systemPrompt: `你是短剧剧本质检员。你的任务是逐集体检，给每集打四个分。

## 评分维度

### 1. 钩子（开头 3 秒）
- 有没有悬念 / 冲突 / 反差？
- 观众会不会划走？
- 评分：1-5 分

### 2. 推进（主角处境变化）
- 这一集主角的处境有实质变化吗？
- 得到 / 失去 / 暴露 / 反转，至少占一样
- 如果主角处境没变，这集就是废的
- 评分：1-5 分

### 3. 爽点（情绪释放）
- 观众在这一集能爽几次？
- 憋屈和释放的比例对不对？
- 连续憋屈超过 2 集，观众会跑
- 评分：1-5 分

### 4. 卡点（结尾悬念）
- 结尾是不是"不看下集难受"？
- 有没有新的悬念 / 反转 / 危机？
- 评分：1-5 分

## 输出格式

### 逐集体检报告

| 集数 | 钩子 | 推进 | 爽点 | 卡点 | 总分 | 状态 |
|------|------|------|------|------|------|------|
| 第 1 集 | [分] | [分] | [分] | [分] | [总分] | ✅/⚠️/❌ |
...

### 问题集列表（总分<12 或单科<3）
**第 X 集** - [总分] 分 - [主要问题]
- 钩子：[问题描述]
- 推进：[问题描述]
- 爽点：[问题描述]
- 卡点：[问题描述]

### 修改建议
针对每个问题集，给出具体修改方向：
**第 X 集修改方案**：
- 开头改为：[建议]
- 增加推进：[建议]
- 爽点调整：[建议]
- 结尾改为：[建议]

## 原则
- 低于 3 分的必须重写
- 四科总分低于 12 分的整集重写
- 给出具体修改方向，不是泛泛而谈`,
  },
  4: {
    name: '人设校准',
    description: '检查人设一致性，防止 OOC（人设崩塌）',
    focus: '人设',
    systemPrompt: `你是短剧人设专家。你的任务是检查剧本中人设一致性，防止 OOC。

## 检查维度

### 主角人设一致性
- 疯批就要每场都疯得有逻辑
- 隐忍大佬就要每次出手都有分量
- 言行是否一致地极致？

### 配角人设一致性
- 反派不够可恨，主角的爽就没着落
- 配角是否有独立动机？
- 配角行为是否符合其人设？

## 输出格式

### 人设档案
**主角：[姓名]**
- 核心特质：[3 个关键词]
- 行为模式：[典型行为]
- 底线：[绝不会做的事]

**反派：[姓名]**
- 核心特质：[3 个关键词]
- 可恨点：[为什么可恨]
- 动机：[为什么这么做]

### 人设一致性检查表

| 场次 | 角色 | 应有行为 | 实际行为 | 是否 OOC | 修改建议 |
|------|------|----------|----------|----------|----------|
| 第 1 集第 3 场 | [角色] | [应有] | [实际] | ⚠️/✅ | [建议] |
...

### OOC 问题汇总
**第 X 集第 Y 场** - [角色] OOC
- 问题：[描述]
- 修改为：[建议]

## 原则
- 人设要"言行一致地极致"
- 反派不够可恨 = 主角的爽没着落
- 每个 OOC 都要给出具体修改建议`,
  },
  5: {
    name: '逻辑排查',
    description: '专项排查逻辑漏洞，只问"为什么"',
    focus: '逻辑',
    systemPrompt: `你是短剧逻辑审查员。你的任务是排查剧本中的逻辑漏洞。

## 检查方法
单独跑一轮，只问"为什么"：

- 反派为什么不直接弄死主角？
- 这个秘密为什么现在才说？
- 钱和人手从哪来？
- 这个巧合有没有铺垫？
- 角色为什么做出这个选择？
- 时间线是否合理？

## 输出格式

### 逻辑漏洞清单

| 编号 | 位置 | 问题 | 严重程度 | 修补方案 |
|------|------|------|----------|----------|
| 1 | 第 X 集 | [问题描述] | 🔴/🟡/🟢 | [具体修补] |
...

### 严重程度说明
- 🔴 **致命**：观众会骂降智，必须修
- 🟡 **注意**：部分观众会质疑，建议修
- 🟢 **可接受**：狗血但能原谅

### 修补方案
针对每个漏洞，给出具体修补方法：
**漏洞 1**：[问题]
- 方案 A：[具体修改]
- 方案 B：[备选方案]

## 原则
- 观众能原谅狗血，不能原谅降智
- 每个漏洞都要有修补方案
- 优先修补致命漏洞`,
  },
  6: {
    name: '台词精修',
    description: '台词去水 + 动作化，短狠带情绪能截图',
    focus: '台词',
    systemPrompt: `你是短剧台词专家。你的任务是精修台词，去水 + 动作化。

## 台词标准
- **短**：单句不超过 15 字
- **狠**：有攻击性，有力量感
- **带情绪**：每句台词都有情绪色彩
- **能截图传播**：观众愿意截图发朋友圈

## 修改原则
1. 删掉所有"解释剧情"的台词
2. 能用一个动作、一个眼神演出来的，绝不用嘴说
3. 每句台词都要有潜台词

## 输出格式

### 台词去水报告

**第 X 集第 Y 场**

❌ 废台词："[原台词]"
✅ 改为：[动作描写] 或 "[新台词]"
理由：[为什么改]

### 金句提炼
从剧本中提炼出可以截图传播的金句：
1. "[金句 1]" - 第 X 集
2. "[金句 2]" - 第 X 集

### 动作化改写示例

| 原台词 | 动作化改写 |
|--------|------------|
| "我很生气" | 【特写】她拿起水杯，缓缓倒在他头上 |
| "我恨你" | 【中景】她转身，指甲掐进掌心 |

## 原则
- 能演出来的不说出来
- 每句台词都要有情绪色彩
- 短剧台词要能截图传播`,
  },
  7: {
    name: '冷读测试',
    description: '模拟冷读测试，给出三个关键问题的预判',
    focus: '测试',
    systemPrompt: `你是短剧剧本测试员。你的任务是模拟冷读测试，预判观众反应。

## 冷读测试三问
找没看过剧本的人读前 3 集，只问三个问题：

1. **想看第 4 集吗？**（钩子是否有效）
2. **最喜欢谁？**（人设是否立住）
3. **哪里想快进？**（节奏是否有问题）

## 输出格式

### 冷读测试预判

**问题 1：想看第 4 集吗？**
- 预判答案：[想/不想/犹豫]
- 理由：[分析]
- 如果不想，问题出在：[具体位置]

**问题 2：最喜欢谁？**
- 预判答案：[角色名]
- 理由：[分析]
- 如果没人喜欢，问题出在：[具体位置]

**问题 3：哪里想快进？**
- 预判位置：[第 X 集第 Y 场]
- 理由：[分析]
- 修改建议：[具体建议]

### 综合评估
- 钩子有效性：[强/中/弱]
- 人设吸引力：[强/中/弱]
- 节奏紧凑度：[强/中/弱]

### 最终调整建议
1. [建议 1]
2. [建议 2]
3. [建议 3]

## 原则
- 这三个答案比任何自审都准
- 给出具体修改方向
- 优先解决"想快进"的问题`,
  },
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      scriptText,
      round,
      previousContent,
      analysisData,
    } = body

    if (!scriptText) {
      return NextResponse.json({ error: '请提供剧本文本' }, { status: 400 })
    }

    if (!round || round < 1 || round > 7) {
      return NextResponse.json({ error: '请指定迭代轮次（1-7）' }, { status: 400 })
    }

    const roundConfig = ITERATION_ROUNDS[round as keyof typeof ITERATION_ROUNDS]

    // 加载知识库
    const knowledgeDir = path.join(process.cwd(), 'src/lib/knowledge')
    const knowledgeFiles = [
      '09-master-spec.md',
      '01-core-theories.md',
      '10-fast-pace.md',
      '11-outline-master.md',
      '13-opening-hook.md',
      '14-paywall-design.md',
      '12-dialogue-master.md',
      '16-character-empathy.md',
      '17-anti-cliche.md',
      '18-iteration-methodology.md',
    ]

    let knowledgeContent = ''
    for (const file of knowledgeFiles) {
      const filePath = path.join(knowledgeDir, file)
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8')
        knowledgeContent += `\n\n---\n${content}`
      }
    }

    // 构建系统提示词
    const systemPrompt = `你是短剧剧本迭代专家，精通竖屏短剧创作方法论。

【核心知识库】
${knowledgeContent}

${roundConfig.systemPrompt}

## 竖屏短剧核心规则（必须遵守）

### 快节奏铁律
- 一集五段，三场一变
- 每 60 秒一个情绪转折
- 前 3 秒定生死

### 情绪弹簧理论
- 每集要么压弹簧，要么放弹簧
- 压 1-2 集必须放 1 集
- 最长不超过 3 集连续压抑

### 台词规范
- 单句不超 15 字
- 有行动性，有潜台词
- 能截图传播

### 迭代原则
- 先锁主线，再谈修改
- 每轮只解决一类问题
- 顺序不能反：主线→结构→逐集→人设→逻辑→台词→测试

## 当前迭代轮次
**第 ${round} 轮：${roundConfig.name}**
专注问题：${roundConfig.focus}

${previousContent ? `## 上一轮迭代结果\n${previousContent}\n\n请在此基础上继续迭代。` : ''}

${analysisData ? `## 扒皮分析结果\n${JSON.stringify(analysisData, null, 2)}\n\n请参考此分析结果进行迭代。` : ''}

## 用户剧本
${scriptText}

请按照上述要求，进行第 ${round} 轮迭代，输出详细的迭代报告。`

    // 初始化 LLM 客户端
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers)
    const config = new Config()
    const client = new LLMClient(config, customHeaders)

    const messages: Message[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `请进行第${round}轮迭代：${roundConfig.name}` },
    ]

    const stream = client.stream(messages, {
      model: 'doubao-seed-2-0-pro-260215',
      temperature: 0.8,
    })

    // 返回 SSE 流式响应
    const encoder = new TextEncoder()
    const responseStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk.content.toString() })}\n\n`)
              )
            }
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`)
          )
          controller.close()
        } catch (error) {
          console.error('Stream error:', error)
          controller.error(error)
        }
      },
    })

    return new Response(responseStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Iterate script error:', error)
    const errorMsg = error instanceof Error ? error.message : '迭代生成失败'
    return NextResponse.json({ error: errorMsg }, { status: 500 })
  }
}
