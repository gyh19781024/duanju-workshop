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

const GENERATE_SYSTEM_PROMPT = `你是竖屏短剧行业的顶级编剧。你的任务是根据用户提供的"扒皮分析要素"，创作一部全新的短剧剧本。

## 创作原则
- 不是抄袭原剧本，而是借鉴其成功的内核、节奏、爽点等要素
- 人物、情节、场景必须全新创作
- 严格遵循竖屏短剧的行业规范
- 第一秒法则：开头必须有异常/危险/反差
- 情绪弹簧理论：每集要么压弹簧，要么放弹簧
- 前3集免费集：3次打脸+1个超级钩子
- 付费卡点：在第N集设置S级或A级卡点
- 台词规范：单句不超15字，有行动性，有潜台词
- 每集1500-2000字

## 爆款升级模式
当用户选择"爆款升级"时，你需要：
1. **保留内核**：原剧本的核心主题和价值观必须保留
2. **保留节奏**：原剧本的节奏曲线和情绪弹簧分布必须保留
3. **升级故事**：用更精彩、更有创意的情节替换原有故事
4. **升级节奏**：让节奏更紧凑，每集都有爆点
5. **升级台词**：写出更有力量、更有记忆点的金句
6. **反套路**：在保留内核的基础上，加入10%的创新元素

## 输出格式
用 Markdown 格式输出完整剧本，包含：
- 剧名、类型、集数、每集时长
- 角色介绍
- 每集内容（场景、镜头语言、对白、动作指导）
- 结尾悬念标注`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      selectedCore,
      selectedPayoffs,
      selectedHooks,
      rhythm,
      paywall,
      dialogueStyle,
      selectedGoldenLines,
      visualStyle,
      antiCliche,
      theme,
      genre,
      episodes,
      duration,
      targetPlatform,
      outputFormat,
      previousContent,
      upgradeMode,
    } = body;

    if (!selectedCore) {
      return NextResponse.json(
        { error: "请至少选择一个内核方向" },
        { status: 400 }
      );
    }

    const knowledge = loadKnowledge();

    // 构建创作提示词
    const elementsDesc = `
## 借鉴要素（从原剧本提取）

### 内核方向
${selectedCore}

### 爽点设计
${selectedPayoffs?.join("\n") || "无特定要求"}

### 钩子设计
${selectedHooks?.join("\n") || "无特定要求"}

### 节奏风格
${rhythm || "快节奏爽文"}

### 付费卡点
${paywall || "第3集设置S级卡点"}

### 台词风格
${dialogueStyle || "口语化，有金句"}

### 参考金句风格
${selectedGoldenLines?.join("\n") || "无"}

### 镜头语言
${visualStyle || "特写为主，情绪冲击力强"}

### 反套路/创新点
${antiCliche || "在套路基础上加入10%新意"}
`;

    const themeDesc = theme ? `## 新剧本主题\n${theme}\n` : "";
    const genreDesc = genre ? `## 类型\n${genre}\n` : "";
    const episodesDesc = episodes ? `## 集数\n${episodes}集\n` : "";
    const durationDesc = duration ? `## 每集时长\n${duration}分钟\n` : "";
    const platformDesc = targetPlatform ? `## 目标平台\n${targetPlatform}\n` : "";

    let userPrompt: string;

    if (previousContent) {
      // 续写模式
      userPrompt = `请继续创作上面的剧本。

【已创作的内容】
${previousContent}

【续写要求】
1. 紧接上文继续创作，不要重复已写过的内容
2. 保持人物性格、剧情走向、文风一致
3. 继续完成剩余的集数
4. 每集结尾继续保持强钩子
5. 直接开始续写，不要重复剧名、角色介绍等已写过的内容
6. 如果上文在某一集中间中断，从该集中断处继续

请继续创作。`;
    } else if (upgradeMode) {
      // 爆款升级模式
      userPrompt = `${elementsDesc}
${themeDesc}${genreDesc}${episodesDesc}${durationDesc}${platformDesc}

## 爆款升级指令

你现在处于"爆款升级"模式。请基于以上从原剧本提取的核心要素，创作一部**全新升级**的短剧剧本。

### 升级要求：
1. **保留内核**：原剧本的核心主题和价值观必须保留
2. **保留节奏**：原剧本的节奏曲线和情绪弹簧分布必须保留
3. **升级故事**：用更精彩、更有创意的情节替换原有故事，让情节更紧凑、冲突更激烈
4. **升级节奏**：让节奏更紧凑，每集都有爆点，情绪弹簧压得更深、放得更猛
5. **升级台词**：写出更有力量、更有记忆点的金句，台词更犀利、更有冲击力
6. **反套路**：在保留内核的基础上，加入10%的创新元素，让观众有意外的惊喜
7. **更强钩子**：开头钩子更抓人，结尾悬念更强烈

### 创作原则：
- 人物、情节、场景必须全新创作，不要抄袭原剧本
- 借鉴其成功的内核、节奏、爽点等要素
- 严格遵循竖屏短剧行业规范
- 输出完整剧本`;
    } else {
      // 全新创作模式
      userPrompt = `${elementsDesc}
${themeDesc}${genreDesc}${episodesDesc}${durationDesc}${platformDesc}

请根据以上借鉴要素，创作一部全新的竖屏短剧剧本。
要求：
1. 人物、情节、场景全部全新创作，不要抄袭原剧本
2. 借鉴其成功的内核、节奏、爽点等要素
3. 严格遵循竖屏短剧行业规范
4. 输出完整剧本`;
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages: Message[] = previousContent
      ? [
          { role: "system", content: GENERATE_SYSTEM_PROMPT + knowledge },
          { role: "user", content: `${elementsDesc}
${themeDesc}${genreDesc}${episodesDesc}${durationDesc}${platformDesc}

请根据以上借鉴要素，创作一部全新的竖屏短剧剧本。` },
          { role: "assistant", content: previousContent },
          { role: "user", content: userPrompt },
        ]
      : [
          { role: "system", content: GENERATE_SYSTEM_PROMPT + knowledge },
          { role: "user", content: userPrompt },
        ];

    const stream = client.stream(messages, {
      model: "doubao-seed-2-0-pro-260215",
      temperature: 0.8,
    });

    const encoder = new TextEncoder();
    const responseStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ content: chunk.content.toString() })}\n\n`
                )
              );
            }
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`)
          );
          controller.close();
        } catch (error) {
          console.error("生成流错误:", error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "生成过程中出错" })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("基于分析生成剧本错误:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}
