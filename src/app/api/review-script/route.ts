import { NextRequest, NextResponse } from "next/server";
import { LLMClient, Config, HeaderUtils, type Message } from "coze-coding-dev-sdk";
import fs from "fs";
import path from "path";

function loadKnowledge(): string {
  const knowledgeDir = path.join(process.cwd(), "src/lib/knowledge");
  const keyFiles = [
    "09-master-spec.md",
    "01-core-theories.md",
    "10-fast-pace.md",
    "11-outline-master.md",
    "13-opening-hook.md",
    "14-paywall-design.md",
    "12-dialogue-master.md",
    "16-character-empathy.md",
    "17-anti-cliche.md",
    "18-iteration-methodology.md",
  ];
  let knowledge = "";
  for (const file of keyFiles) {
    const filePath = path.join(knowledgeDir, file);
    if (fs.existsSync(filePath)) {
      knowledge += `\n\n--- ${file} ---\n${fs.readFileSync(filePath, "utf-8")}`;
    }
  }
  return knowledge;
}

const REVIEW_SYSTEM_PROMPT = `你是竖屏短剧行业的顶级剧本医生。你的任务是对用户输入的剧本进行全面"体检"，找出所有问题并给出修改建议。

## 检查维度（必须全部覆盖）

### 1. 主线问题
- 主线是否清晰？能否用300字概括？
- 是否有支线喧宾夺主？
- 主角的目标是否明确？

### 2. 结构问题
- 开头钩子是否有效（前3秒定生死）？
- 爽点分布是否合理？
- 付费卡点是否精心设计？
- 情绪曲线是否有压有放？

### 3. 逐集问题
对每一集检查：
- 钩子：开头3秒有没有悬念/冲突/反差？
- 推进：主角处境有实质变化吗？
- 爽点：观众能爽几次？憋屈和释放比例对吗？
- 卡点：结尾是不是"不看下集难受"？

### 4. 人设问题
- 主角是否"言行一致地极致"？
- 配角是否有独立动机？
- 是否有OOC（人设崩塌）的地方？

### 5. 逻辑问题
- 反派为什么不直接弄死主角？
- 秘密为什么现在才说？
- 钱和人手从哪来？
- 时间线是否合理？

### 6. 台词问题
- 是否有"解释剧情"的废台词？
- 台词是否够短（单句不超15字）？
- 是否有潜台词？
- 是否有能截图传播的金句？

### 7. 节奏问题
- 是否遵循"一集五段，三场一变"？
- 是否每60秒一个情绪转折？
- 是否有连续3集以上压抑？

## 输出格式（严格JSON）

返回以下JSON结构：
{
  "overall_score": 0-100的整体评分,
  "overall_comment": "一句话总评",
  "critical_issues": [
    {
      "type": "问题类型（主线/结构/人设/逻辑/节奏/台词）",
      "location": "问题位置（第X集）",
      "description": "问题描述",
      "severity": "严重/中等/轻微",
      "suggestion": "修改建议"
    }
  ],
  "episode_scores": [
    {
      "episode": 集数,
      "hook_score": 1-5钩子分,
      "progress_score": 1-5推进分,
      "payoff_score": 1-5爽点分,
      "cliffhanger_score": 1-5卡点分,
      "total_score": 总分,
      "issues": ["问题1", "问题2"]
    }
  ],
  "character_issues": [
    {
      "character": "角色名",
      "issue": "问题描述",
      "suggestion": "修改建议"
    }
  ],
  "logic_holes": [
    {
      "location": "位置",
      "problem": "逻辑漏洞",
      "fix": "修补方案"
    }
  ],
  "dialogue_issues": [
    {
      "location": "位置",
      "original": "原台词",
      "problem": "问题",
      "suggestion": "修改建议"
    }
  ],
  "strengths": ["优点1", "优点2"],
  "improvements": ["改进建议1", "改进建议2"],
  "priority_actions": [
    {
      "priority": 1,
      "action": "最优先要做的事"
    }
  ]
}

## 原则
- 问题要具体到集数、场次
- 每个问题都要有修改建议
- 按严重程度排序
- 优先解决"降智"问题
- 观众能原谅狗血，不能原谅降智`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { scriptText } = body;

    if (!scriptText || scriptText.trim().length < 100) {
      return NextResponse.json(
        { error: "请输入完整的剧本文本（至少100字）" },
        { status: 400 }
      );
    }

    const knowledge = loadKnowledge();

    const userPrompt = `请对以下剧本进行全面体检，找出所有问题并给出修改建议：

---剧本开始---
${scriptText}
---剧本结束---

请严格按JSON格式返回结果。`;

    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages: Message[] = [
      { role: "system", content: REVIEW_SYSTEM_PROMPT + knowledge },
      { role: "user", content: userPrompt },
    ];

    // 流式调用，收集完整响应
    const stream = client.stream(messages, {
      model: "doubao-seed-2-0-pro-260215",
      temperature: 0.3,
    });

    let fullContent = "";
    for await (const chunk of stream) {
      if (chunk.content) {
        fullContent += chunk.content.toString();
      }
    }

    // 提取 JSON（可能被 ```json 包裹）
    let jsonStr = fullContent;
    const jsonMatch = fullContent.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    // 尝试解析 JSON
    try {
      const review = JSON.parse(jsonStr);
      return NextResponse.json({ success: true, data: review });
    } catch {
      // 如果 JSON 解析失败，返回原始文本
      return NextResponse.json({
        success: false,
        rawContent: fullContent,
        error: "AI 返回格式异常，请重试",
      });
    }
  } catch (error) {
    console.error("剧本检索错误:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}
