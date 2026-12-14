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
    "13-opening-hook.md",
    "14-paywall-design.md",
    "12-dialogue-master.md",
    "16-character-empathy.md",
    "17-anti-cliche.md",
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

const ANALYSIS_SYSTEM_PROMPT = `你是竖屏短剧行业的顶级剧本分析师。你的任务是对用户输入的剧本文本进行深度"扒皮"分析，并以严格的 JSON 格式返回结构化结果。

## 输出格式（必须是合法 JSON）

返回一个 JSON 对象，包含以下字段：

{
  "summary": "一句话概括这个剧本",
  "cores": ["内核选项1", "内核选项2", "内核选项3"],
  "characters": [
    {"name": "角色名", "tags": ["标签1", "标签2"], "empathy": "共情钩子描述"}
  ],
  "payoffs": ["爽点1描述", "爽点2描述", "爽点3描述"],
  "hooks": ["开头钩子描述", "结尾悬念描述"],
  "rhythm": "节奏描述（如：快节奏爽文，每集3个爽点）",
  "paywall": "付费卡点描述",
  "dialogue_style": "台词风格描述",
  "golden_lines": ["金句1", "金句2", "金句3"],
  "visual_style": "镜头语言描述",
  "anti_cliche": "反套路/创新点描述",
  "score": 8,
  "potential": "S/A/B/C/D",
  "improvements": ["改进建议1", "改进建议2", "改进建议3"]
}

## 分析原则
- 客观公正，用数据说话
- cores 必须给出 3 个不同的内核方向供用户选择
- characters 列出主要角色（2-4个）
- payoffs 列出 3-5 个核心爽点
- hooks 给出开头和结尾的钩子设计
- golden_lines 提取 3 句最精彩的台词
- 所有字段必须有内容，不能为空`;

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

    const userPrompt = `请对以下剧本进行扒皮分析，并严格按 JSON 格式返回结果：

---剧本开始---
${scriptText}
---剧本结束---`;

    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages: Message[] = [
      { role: "system", content: ANALYSIS_SYSTEM_PROMPT + knowledge },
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

    const content = fullContent;

    // 提取 JSON（可能被 ```json 包裹）
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    // 尝试解析 JSON
    try {
      const analysis = JSON.parse(jsonStr);
      return NextResponse.json({ success: true, data: analysis });
    } catch {
      // 如果 JSON 解析失败，返回原始文本
      return NextResponse.json({
        success: false,
        rawContent: content,
        error: "AI 返回格式异常，请重试",
      });
    }
  } catch (error) {
    console.error("剧本分析错误:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}
